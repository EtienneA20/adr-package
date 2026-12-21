import {
  BackSide,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshDepthMaterial,
  NoBlending,
  OrthographicCamera,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type Box3,
  type Scene,
  type WebGLRenderer,
} from "three";

/** Côté de la texture d'ombre (pixels). */
const RESOLUTION = 512;

/** Pas des deux passes de flou, en part du côté de la texture. */
const BLUR_STEPS = [2 / 256, 0.8 / 256] as const;

/** Opacité de l'ombre au contact du sol. */
const SHADOW_OPACITY = 0.45;

/** Moteur de rendu, réduit à ce que l'ombre utilise. */
type ShadowRenderer = Pick<WebGLRenderer, "getRenderTarget" | "setRenderTarget" | "render">;

/** Emprise de l'ombre au sol. */
interface IShadowFootprint {
  /** Centre, juste sous la scène. */
  readonly center: Vector3;
  /** Côté du carré (m). */
  readonly size: number;
  /** Hauteur au-dessus du sol qui porte une ombre (m). */
  readonly height: number;
}

/**
 * Emprise de l'ombre d'une boîte : un carré deux fois plus large qu'elle, pour que le flou
 * s'éteigne avant le bord.
 *
 * @param box - Boîte englobante de la scène.
 * @returns L'emprise.
 */
function shadowFootprint(box: Box3): IShadowFootprint {
  const center = box.getCenter(new Vector3());
  const extent = box.getSize(new Vector3());
  return {
    center: new Vector3(center.x, box.min.y - extent.y * 0.002, center.z),
    size: Math.max(extent.x, extent.z, 1e-4) * 2,
    height: Math.max(extent.y, 1e-3) * 2,
  };
}

/**
 * Matériau de la première passe : noir, d'autant plus opaque que la surface est près du sol.
 *
 * @returns Le matériau.
 */
function createHeightMaterial(): MeshDepthMaterial {
  const material = new MeshDepthMaterial({ blending: NoBlending });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      /}\s*$/,
      "gl_FragColor = vec4( vec3( 0.0 ), 1.0 - gl_FragCoord.z ); }",
    );
  };
  return material;
}

/**
 * Matériau de flou gaussien à neuf prises, dans une direction.
 *
 * @returns Le matériau.
 */
function createBlurMaterial(): ShaderMaterial {
  return new ShaderMaterial({
    blending: NoBlending,
    depthTest: false,
    depthWrite: false,
    uniforms: { source: { value: null }, offset: { value: new Vector2() } },
    vertexShader:
      "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position, 1.0 ); }",
    fragmentShader: `
      uniform sampler2D source;
      uniform vec2 offset;
      varying vec2 vUv;
      void main() {
        float alpha = texture2D( source, vUv ).a * 0.1633;
        alpha += ( texture2D( source, vUv + offset ).a + texture2D( source, vUv - offset ).a ) * 0.1531;
        alpha += ( texture2D( source, vUv + 2.0 * offset ).a + texture2D( source, vUv - 2.0 * offset ).a ) * 0.12245;
        alpha += ( texture2D( source, vUv + 3.0 * offset ).a + texture2D( source, vUv - 3.0 * offset ).a ) * 0.0918;
        alpha += ( texture2D( source, vUv + 4.0 * offset ).a + texture2D( source, vUv - 4.0 * offset ).a ) * 0.051;
        gl_FragColor = vec4( vec3( 0.0 ), alpha );
      }`,
  });
}

/**
 * Ombre de contact d'une scène : sa silhouette vue du sol, assombrie près de lui, puis floutée.
 *
 * Le package a la sienne parce que celle de drei (`ContactShadows`) pose son plan de flou à
 * l'origine de la scène : chaque passe y décale l'ombre d'un objet qui n'est pas centré. Ici, le
 * flou se fait dans le repère de l'image, sans dépendre de la position.
 *
 * @internal
 */
export class ContactShadow {
  /** Rendu de la silhouette, puis résultat des passes verticales. */
  private readonly front = new WebGLRenderTarget(RESOLUTION, RESOLUTION, {
    magFilter: LinearFilter,
    minFilter: LinearFilter,
  });
  /** Résultat des passes horizontales. */
  private readonly back = new WebGLRenderTarget(RESOLUTION, RESOLUTION, {
    magFilter: LinearFilter,
    minFilter: LinearFilter,
    depthBuffer: false,
  });
  /** Matériau de la silhouette. */
  private readonly heights = createHeightMaterial();
  /** Matériau du flou. */
  private readonly blur = createBlurMaterial();
  /** Image entière. */
  private readonly quad = new Mesh(new PlaneGeometry(2, 2), this.blur);
  /** Caméra sous le sol, tournée vers le haut. */
  private readonly camera = new OrthographicCamera();

  /** Emprise au sol. */
  private readonly footprint: IShadowFootprint;
  /**
   * Plan de l'ombre, à ajouter à la scène : u suit l'axe x, v l'axe z. Il n'est visible que du
   * dessus, pour ne pas cacher le dessous des pièces.
   */
  readonly plane: Mesh<PlaneGeometry, MeshBasicMaterial>;

  /**
   * Prépare l'ombre d'une boîte ; rien n'est dessiné avant `render`.
   *
   * @param box - Boîte englobante de la scène.
   */
  constructor(box: Box3) {
    this.footprint = shadowFootprint(box);
    this.quad.frustumCulled = false;
    const { size, center } = this.footprint;
    this.plane = new Mesh(
      new PlaneGeometry(size, size),
      new MeshBasicMaterial({
        map: this.front.texture,
        side: BackSide,
        transparent: true,
        opacity: SHADOW_OPACITY,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    this.plane.rotation.x = Math.PI / 2;
    this.plane.position.copy(center);
  }

  /**
   * Dessine l'ombre, et laisse la scène et le moteur dans leur état.
   *
   * @param gl - Moteur de rendu.
   * @param scene - Scène.
   */
  render(gl: ShadowRenderer, scene: Scene): void {
    this.aim(this.footprint);
    const target = gl.getRenderTarget();
    const { background, overrideMaterial } = scene;
    this.plane.visible = false;
    Object.assign(scene, { background: null, overrideMaterial: this.heights });
    gl.setRenderTarget(this.front);
    gl.render(scene, this.camera);
    Object.assign(scene, { background, overrideMaterial });
    this.plane.visible = true;
    for (const step of BLUR_STEPS) {
      this.pass(gl, this.front, this.back, [step, 0]);
      this.pass(gl, this.back, this.front, [0, step]);
    }
    gl.setRenderTarget(target);
  }

  /** Libère les textures, les géométries et les matériaux. */
  dispose(): void {
    for (const resource of [this.front, this.back, this.heights, this.blur]) resource.dispose();
    for (const { geometry } of [this.quad, this.plane]) geometry.dispose();
    this.plane.material.dispose();
  }

  /**
   * Place la caméra sous l'emprise, tournée vers le haut, x vers la droite de l'image.
   *
   * @param footprint - Emprise.
   */
  private aim({ center, size, height }: IShadowFootprint): void {
    Object.assign(this.camera, {
      left: -size / 2,
      right: size / 2,
      top: size / 2,
      bottom: -size / 2,
      near: 0,
      far: height,
    });
    this.camera.position.copy(center);
    this.camera.up.set(0, 0, 1);
    this.camera.lookAt(center.x, center.y + 1, center.z);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
  }

  /**
   * Passe de flou d'une texture vers une autre.
   *
   * @param gl - Moteur de rendu.
   * @param from - Texture lue.
   * @param to - Texture écrite.
   * @param offset - Pas entre deux prises (u, v).
   */
  private pass(
    gl: ShadowRenderer,
    from: WebGLRenderTarget,
    to: WebGLRenderTarget,
    offset: readonly [number, number],
  ): void {
    this.blur.uniforms.source = { value: from.texture };
    this.blur.uniforms.offset = { value: new Vector2(...offset) };
    gl.setRenderTarget(to);
    gl.render(this.quad, this.camera);
  }
}
