const SYMBOLS_AND_SPACING = /[\s\r\n\t，。！？!?,.;；：:、【】()[\]{}"'“”‘’·•|/\\_\-]+/g;
const EMOJI_AND_VARIATION = /[\p{Extended_Pictographic}\uFE0F]/gu;

export function normalizeJobText(input: string): string {
  return input.normalize("NFKC").replace(EMOJI_AND_VARIATION, "").replace(SYMBOLS_AND_SPACING, "");
}

export function findMatchedTerms(rawText: string, terms: string[]): string[] {
  const normalizedText = normalizeJobText(rawText);

  return terms.filter((term) => {
    const normalizedTerm = normalizeJobText(term);
    return normalizedTerm.length > 0 && normalizedText.includes(normalizedTerm);
  });
}
