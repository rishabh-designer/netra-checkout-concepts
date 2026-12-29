import type { BotDefinition } from "@netra/types/netrabot";

/** Loads the NetraBot definition (mock for now). Imported lazily: it's ~37 KB,
 *  so it's only fetched when the first bot mounts. */
export async function getNetraBotDefinition(): Promise<BotDefinition> {
  const { mockNetraBotDefinition } = await import("@netra/mocks/netrabot");
  return structuredClone(mockNetraBotDefinition);
}
