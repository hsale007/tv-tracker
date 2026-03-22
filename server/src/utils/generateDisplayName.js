export default function geneateDisplayName(displayName) {
  let randomSuffix = Math.floor(Math.random() * 9000 + 1000);
  return displayName + "_" + randomSuffix;
}
