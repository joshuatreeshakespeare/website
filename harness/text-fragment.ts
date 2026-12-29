const wordsAtEachEnd = 3;

function encodedForTextFragment(text: string): string {
  return encodeURIComponent(text).replaceAll("-", "%2D");
}

function textDirective(words: string[]): string {
  if (words.length <= wordsAtEachEnd * 2) return encodedForTextFragment(words.join(" "));
  const [start, end] = [words.slice(0, wordsAtEachEnd), words.slice(-wordsAtEachEnd)];
  return `${encodedForTextFragment(start.join(" "))},${encodedForTextFragment(end.join(" "))}`;
}

export function textFragmentLink(pageAddress: string, text: string): string {
  return `${pageAddress}#:~:text=${textDirective(text.trim().split(/\s+/))}`;
}
