export const scrollMemory = {};

export function addToScrollMemory(key, scrollAmount) {
  if (!scrollMemory[key]) scrollMemory[key] = 0;
  scrollMemory[key] += scrollAmount;
}

export function saveScrollPosition(key, scrollPosition) {
  if (!scrollMemory[key]) scrollMemory[key] = 0;
  scrollMemory[key] = scrollPosition;
}

export function getScrollPosition(key) {
  if (!scrollMemory[key]) return 0;
  return scrollMemory[key];
}
