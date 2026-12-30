/* CAR, EAR and CPM's composite answer: the project (or machinery) value and its extra covers, by the classic
   form's keys. Terrorism starts on at the classic figure (project plus plant value) and keeps up with it until
   the customer types their own. */

export type ProjectValues = Record<string, string | number | null | undefined>;

const amountOf = (v: ProjectValues[string]) => parseInt(String(v ?? "") || "0", 10) || 0;
export const isGiven = (v: ProjectValues[string]) => v != null && String(v) !== "";

/** What Terrorism covers unless changed. */
export const projectTotal = (v: ProjectValues) => amountOf(v.constructionProjectValue) + amountOf(v.plantAndMachineryValue);

/** The covers' keys, as the classic block saves them. */
export type ProjectCover = "terrorismValue" | "thirdPartyLimitLiability" | "surroundingPropertyValue" | "plantAndMachineryValue";

/** On unless the customer switched it off (saved as an empty value). */
export const terrorismOn = (v: ProjectValues) => v.terrorismValue === undefined || isGiven(v.terrorismValue);

/** Whether Terrorism's amount is still the automatic one. */
export const terrorismFollows = (v: ProjectValues) =>
  v.terrorismValue === undefined || (isGiven(v.terrorismValue) && Number(v.terrorismValue) === projectTotal(v));

/** Whether a cover is on, going by what's saved. */
export const coverOn = (v: ProjectValues, cover: ProjectCover) => (cover === "terrorismValue" ? terrorismOn(v) : isGiven(v[cover]));

/** The answer with one value changed; an automatic Terrorism amount keeps up with it. */
export function withValue(values: ProjectValues, key: string, value: string | number): ProjectValues {
  const next: ProjectValues = { ...values, [key]: value };
  // As the classic block: without third party liability there's no surrounding property either.
  if (key === "thirdPartyLimitLiability" && value === "") next.surroundingPropertyValue = "";
  if (key === "terrorismValue" || !terrorismFollows(values)) return next;
  return withTerrorism(next);
}

/** The answer with a cover switched: off empties what was saved for it; on opens it (Terrorism with its amount). */
export function withCover(values: ProjectValues, cover: ProjectCover, on: boolean): ProjectValues {
  if (!on) return withValue(values, cover, "");
  return cover === "terrorismValue" ? withTerrorism(values) : values;
}

/** Whether the value, or the amount of a cover that's on, is still to be filled in. */
export function isIncomplete(values: ProjectValues, covers: Partial<Record<ProjectCover, boolean>>): boolean {
  if (!amountOf(values.constructionProjectValue)) return true;
  return (Object.keys(covers) as ProjectCover[]).some((c) => covers[c] && (c === "thirdPartyLimitLiability" ? !isGiven(values[c]) : !amountOf(values[c])));
}

/** Terrorism on at the automatic figure; not saved until there is a figure (an empty one means switched off). */
export function withTerrorism(values: ProjectValues): ProjectValues {
  const { terrorismValue: _, ...rest } = values;
  const total = projectTotal(rest);
  return total ? { ...rest, terrorismValue: total } : rest;
}
