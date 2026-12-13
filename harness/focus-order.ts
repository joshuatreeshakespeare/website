export type KeyboardWalk = { focused: string[]; leftThePage: boolean };

function unreached(readingOrder: string[], { focused }: KeyboardWalk): string[] {
  return readingOrder
    .filter((element) => !focused.includes(element))
    .map((element) => `Tab never reaches "${element}"`);
}

function outOfOrder(readingOrder: string[], { focused }: KeyboardWalk): string[] {
  const reachedInReadingOrder = readingOrder.filter((element) => focused.includes(element));
  const first = reachedInReadingOrder.findIndex((element, index) => focused[index] !== element);
  if (first === -1) return [];
  const from = first === 0 ? "the top of the page" : `"${focused[first - 1]}"`;
  return [
    `Tab moves from ${from} to "${focused[first]}", but reading order puts "${reachedInReadingOrder[first]}" next`,
  ];
}

function stuck({ focused, leftThePage }: KeyboardWalk): string[] {
  if (leftThePage) return [];
  const [from, backTo] = focused.slice(-2);
  return [`Focus is stuck: Tab moves from "${from}" back to "${backTo}" instead of leaving the page`];
}

export function findFocusOrderProblems(readingOrder: string[], walk: KeyboardWalk): string[] {
  return [...unreached(readingOrder, walk), ...outOfOrder(readingOrder, walk), ...stuck(walk)];
}
