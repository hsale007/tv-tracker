export const scrollMemory = {};

export function addToScrollMemory(key, scrollAmount) {
  console.log("In scroll memory ", scrollAmount);
  if (!scrollMemory[key]) scrollMemory[key] = 0;
  scrollMemory[key] += scrollAmount;
}

export function getScrollPosition(key) {
  if (!scrollMemory[key]) return 0;
  return scrollMemory[key];
}
