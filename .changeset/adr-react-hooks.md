---
"@etiennea20/adr-react": minor
---

Hooks : catégorie `hooks` (`useDisclosure`, `useDebouncedValue`, `useLocalStorage`,
`useCopyToClipboard`) et catégorie `crud` (`useCrudDisclosure`, `useCrudList`, `useCrudDetail`)
dans le point d'entrée principal ; hooks de requête Axios + TanStack Query dans
`@etiennea20/adr-react/fetch` (`HttpProvider`, `useHttpClient`, `httpQueryKey`, `useApiQuery`,
`useApiMutation`, `useHttpGet`, `useHttpGetList`, `useHttpPost`, `useHttpPut`, `useHttpPatch`,
`useHttpDelete`, `useHttpCrud`, `useHttpDownload`) ; `useListQuery` dans
`@etiennea20/adr-react/routing`.
