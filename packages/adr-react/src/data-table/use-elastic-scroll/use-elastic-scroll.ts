import { type RefObject, useEffect, useRef } from "react";

/** Dépassement maximal, en pixels. */
const MAX_PULL_PX = 12;
/** Défilement poussé au-delà du bout pour atteindre l'essentiel du dépassement. */
const RESISTANCE_PX = 120;
/** Temps sans molette après lequel le contenu revient. */
const RELEASE_DELAY_MS = 80;
const EASE = "cubic-bezier(0.2, 0, 0, 1)";

type Axis = "x" | "y";

/**
 * Indique si le système a déjà son propre rebond (macOS, iOS).
 *
 * @returns `true` sur une machine Apple.
 */
function hasNativeBounce(): boolean {
  return /mac|iphone|ipad|ipod/i.test(navigator.userAgent);
}

/**
 * Indique si l'utilisateur réduit les animations.
 *
 * @returns `true` si les mouvements doivent être évités.
 */
function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Indique si la zone déborde dans un axe.
 *
 * @param container - Zone qui défile.
 * @param axis - Axe.
 * @returns `true` s'il y a de quoi défiler.
 */
function overflows(container: HTMLElement, axis: Axis): boolean {
  return axis === "y"
    ? container.scrollHeight - container.clientHeight > 1
    : container.scrollWidth - container.clientWidth > 1;
}

/**
 * Indique si le défilement est au bout, dans le sens poussé.
 *
 * @param container - Zone qui défile.
 * @param axis - Axe.
 * @param delta - Défilement demandé (signé).
 * @returns `true` si la zone ne peut plus avancer.
 */
function isAtEdge(container: HTMLElement, axis: Axis, delta: number): boolean {
  const vertical = axis === "y";
  const position = vertical ? container.scrollTop : container.scrollLeft;
  const max = vertical
    ? container.scrollHeight - container.clientHeight
    : container.scrollWidth - container.clientWidth;
  return delta > 0 ? position >= max - 1 : position <= 1;
}

/**
 * Pose le rebond sur une zone.
 *
 * @param container - Zone qui défile, qui contient un `<table>`.
 * @returns Le nettoyage.
 */
function attach(container: HTMLElement): () => void {
  let pull = 0;
  let moved: HTMLElement | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const release = (): void => {
    pull = 0;
    if (!moved) return;
    moved.style.transition = `transform 250ms ${EASE}`;
    moved.style.transform = "";
    moved = null;
  };

  const stretch = (axis: Axis, delta: number): void => {
    // Le corps seul en vertical : l'en-tête fixe ne bouge pas. Tout le tableau en horizontal.
    const target = container.querySelector<HTMLElement>(axis === "y" ? "tbody" : "table");
    if (!target) return;
    if (moved !== target) release();
    moved = target;
    pull += delta;
    const offset = -Math.sign(pull) * MAX_PULL_PX * (1 - Math.exp(-Math.abs(pull) / RESISTANCE_PX));
    target.style.transition = `transform 100ms ${EASE}`;
    target.style.transform = `translate${axis.toUpperCase()}(${offset.toFixed(1)}px)`;
    clearTimeout(timer);
    timer = setTimeout(release, RELEASE_DELAY_MS);
  };

  const onWheel = (event: WheelEvent): void => {
    if (event.ctrlKey) return;
    const axis: Axis = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? "x" : "y";
    const delta = axis === "x" ? event.deltaX : event.deltaY;
    const canScroll = overflows(container, axis);
    // Une zone qui ne déborde pas en hauteur laisse la page défiler.
    if (axis === "y") container.style.overscrollBehaviorY = canScroll ? "contain" : "auto";
    if (canScroll && isAtEdge(container, axis, delta) && !prefersReducedMotion()) {
      stretch(axis, delta);
    }
  };

  container.addEventListener("wheel", onWheel, { passive: true });
  return () => {
    clearTimeout(timer);
    container.removeEventListener("wheel", onWheel);
  };
}

/**
 * Fin de défilement élastique d'un tableau : à la molette, le contenu dépasse le bout de quelques
 * pixels puis revient. Le défilement reste natif ; rien n'est ajouté sur les systèmes qui ont
 * déjà leur rebond, ni quand l'utilisateur réduit les animations.
 *
 * @returns La `ref` à poser sur la zone qui défile, présente dès le premier rendu.
 * @internal
 */
export function useElasticScroll(): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current || hasNativeBounce()) return undefined;
    return attach(ref.current);
  }, []);
  return ref;
}
