/* eslint-disable @typescript-eslint/naming-convention, no-var -- déclarations globales : noms standard
   de l'API Fetch, et `declare var` pour fusionner avec la globale du même nom. */
// API Fetch standard (navigateur, Node ≥ 18, Deno, Bun, edge) : le tsconfig n'inclut ni `DOM`
// ni les types Node, on déclare donc ici, pour la compilation du seul sous-chemin `/server`,
// le sous-ensemble utilisé. Les types publiés référencent les globales `Request` et `Response`
// du projet consommateur (DOM ou `@types/node`), dont ces déclarations sont un sous-ensemble.
// ESLint interdit ces globales hors de `src/server/**`.

interface Headers {
  get(name: string): string | null;
  has(name: string): boolean;
  set(name: string, value: string): void;
}

declare var Headers: {
  prototype: Headers;
  new (init?: Record<string, string>): Headers;
};

interface ResponseInit {
  status?: number;
  statusText?: string;
  headers?: Record<string, string> | Headers;
}

interface Response {
  readonly status: number;
  readonly ok: boolean;
  readonly headers: Headers;
  json(): Promise<unknown>;
  text(): Promise<string>;
}

declare var Response: {
  prototype: Response;
  new (body?: string | null, init?: ResponseInit): Response;
  json(data: unknown, init?: ResponseInit): Response;
  redirect(url: string, status?: number): Response;
};

interface RequestInit {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}

interface Request {
  readonly url: string;
  readonly method: string;
  readonly headers: Headers;
  json(): Promise<unknown>;
  text(): Promise<string>;
}

declare var Request: {
  prototype: Request;
  new (input: string, init?: RequestInit): Request;
};

interface URLSearchParams {
  get(name: string): string | null;
  entries(): IterableIterator<[string, string]>;
  [Symbol.iterator](): IterableIterator<[string, string]>;
}

declare var URLSearchParams: {
  prototype: URLSearchParams;
  new (init?: string | Record<string, string>): URLSearchParams;
};

interface URL {
  readonly href: string;
  readonly pathname: string;
  readonly searchParams: URLSearchParams;
}

declare var URL: {
  prototype: URL;
  new (url: string, base?: string): URL;
};
