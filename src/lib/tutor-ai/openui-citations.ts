// Require an explicit source label inside OpenUI strings: [1] may be ordinary data.
export function splitOpenUiCitations(text: string) {
  return text.split(/(\[Sumber\s+\d+(?:\s*,\s*(?:Sumber\s+)?\d+)*\])/gi).map((part, index) => ({
    text: part,
    sources: index % 2 === 0 ? [] : [...new Set((part.match(/\d+/g) ?? []).map(Number))],
  }));
}

export function* openUiCitationNumbers(markdown: string) {
  for (const block of markdown.matchAll(/^ {0,3}(`{3,}|~{3,})openui[ \t]*\r?\n([\s\S]*?)^ {0,3}\1[ \t]*\r?$/gm)) {
    for (const string of block[2].matchAll(/"(?:[^"\\]|\\.)*"/g)) {
      for (const part of splitOpenUiCitations(string[0])) yield* part.sources;
    }
  }
}
