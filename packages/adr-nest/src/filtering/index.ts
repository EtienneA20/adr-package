/**
 * Sous-chemin `@etiennea20/adr-nest/filtering` (exige `zod` ≥ 4 et `@etiennea20/adr-misc`) :
 * requêtes de liste validées par le contrat partagé avec le front et converties en critères
 * neutres vis-à-vis de l'ORM. La couche de critères vient de `@etiennea20/adr-misc/criteria`
 * (mêmes fonctions et types, réexportés ici).
 *
 * @packageDocumentation
 * @module filtering
 */

export * from "./criteria";
export * from "./list-query";
export * from "./parse-list-query";
