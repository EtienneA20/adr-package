import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

import type { IUrlAdapter, IUrlNavigateOptions } from "../../list";

/**
 * Adaptateur d'URL pour l'App Router de Next.js (`next/navigation`) : lit les paramètres de la
 * page courante et navigue avec `router.push` (ou `router.replace`), sans remonter en haut de la
 * page.
 *
 * À passer à `useUrlListQuery` (`@etiennea20/adr-react/list`) dans un composant client. Comme
 * tout composant qui lit `useSearchParams`, la page doit l'envelopper dans un `<Suspense>` pour
 * rester prérendue statiquement (sinon Next.js la rend entièrement côté client).
 *
 * @returns L'adaptateur, stable tant que l'URL ne change pas.
 * @example
 * ```tsx
 * "use client";
 *
 * import { useUrlListQuery } from "@etiennea20/adr-react/list";
 * import { useNextUrlAdapter } from "@etiennea20/adr-react/next";
 *
 * export function Books() {
 *   const [query, setQuery] = useUrlListQuery(bookListQuery, useNextUrlAdapter());
 *   // …
 * }
 * ```
 * @since 0.4.0
 */
export function useNextUrlAdapter(): IUrlAdapter {
  const search = useSearchParams().toString();
  const pathname = usePathname();
  const router = useRouter();
  const params = useMemo(() => Object.fromEntries(new URLSearchParams(search)), [search]);
  const navigate = useCallback(
    (next: Readonly<Record<string, string>>, options: IUrlNavigateOptions) => {
      const query = new URLSearchParams(next).toString();
      const href = query === "" ? pathname : `${pathname}?${query}`;
      if (options.replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    },
    [pathname, router],
  );
  return useMemo(() => ({ params, navigate }), [params, navigate]);
}
