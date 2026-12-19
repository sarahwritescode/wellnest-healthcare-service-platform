// Makes typed text safe to use in a pattern, so characters like ( or * have no special meaning.
export const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
