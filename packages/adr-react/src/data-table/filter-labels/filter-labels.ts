import type { EFilterOperator } from "@etiennea20/adr-misc/contract";

/**
 * Libellés français des opérateurs de filtre du contrat de liste.
 *
 * @internal
 */
export const FILTER_OPERATOR_LABELS: Readonly<Record<EFilterOperator, string>> = {
  eq: "est égal à",
  ne: "est différent de",
  gt: "est supérieur à",
  gte: "est supérieur ou égal à",
  lt: "est inférieur à",
  lte: "est inférieur ou égal à",
  between: "est compris entre",
  in: "fait partie de",
  nin: "ne fait pas partie de",
  contains: "contient",
  startsWith: "commence par",
  endsWith: "se termine par",
  isNull: "est vide",
};
