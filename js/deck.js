// Колода слов: сначала неиспользованные, без повторов, перемешивание при исчерпании.

export function shuffle(arr, rnd = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createDeck(words, used = [], rnd = Math.random) {
  const all = [...new Set(words)];
  let usedList = used.filter((w) => all.includes(w));
  const usedSet = new Set(usedList);
  let pile = shuffle(all.filter((w) => !usedSet.has(w)), rnd);
  let last = null;

  function refill() {
    usedList = [];
    pile = shuffle(all, rnd);
    if (pile.length > 1 && pile[0] === last) {
      [pile[0], pile[1]] = [pile[1], pile[0]];
    }
  }

  return {
    next() {
      if (all.length === 0) return '';
      if (pile.length === 0) refill();
      last = pile.shift();
      usedList.push(last);
      return last;
    },
    used() {
      return [...usedList];
    },
  };
}
