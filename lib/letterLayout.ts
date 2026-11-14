export type PlacedLetter = Readonly<{ char: string; word: number; index: number; x: number; y: number; width: number }>;
export type Advances = Readonly<Record<string, number>>;

function advanceOf(advances: Advances, char: string): number {
  const a = advances[char];
  if (a === undefined) throw new Error(`No advance for character "${char}"`);
  return a;
}

function wordWidth(word: string, advances: Advances): number {
  return [...word].reduce((sum, ch) => sum + advanceOf(advances, ch), 0);
}

function placeWord(word: string, wordIndex: number, startX: number, y: number, firstIndex: number, advances: Advances): PlacedLetter[] {
  return [...word].reduce<{ x: number; letters: PlacedLetter[] }>(
    (acc, char, i) => {
      const width = advanceOf(advances, char);
      return { x: acc.x + width, letters: [...acc.letters, { char, word: wordIndex, index: firstIndex + i, x: acc.x, y, width }] };
    },
    { x: startX, letters: [] },
  ).letters;
}

/** Two words on one line, with an empty gap of `gap` centered on x = 0 (where the character stands). */
export function layoutSplitName(words: readonly [string, string], advances: Advances, gap: number): PlacedLetter[] {
  if (gap < 0) throw new RangeError("layoutSplitName: gap must be >= 0");
  const [left, right] = words;
  const leftStart = -gap / 2 - wordWidth(left, advances);
  return [...placeWord(left, 0, leftStart, 0, 0, advances), ...placeWord(right, 1, gap / 2, 0, left.length, advances)];
}

/** Each word centered on its own row; row 0 on top, rows `lineHeight` apart. */
export function layoutStackedName(words: readonly string[], advances: Advances, lineHeight: number): PlacedLetter[] {
  let firstIndex = 0;
  return words.flatMap((word, row) => {
    const placed = placeWord(word, row, -wordWidth(word, advances) / 2, -row * lineHeight, firstIndex, advances);
    firstIndex += word.length;
    return placed;
  });
}
