export const getScoreColor = (score: number): string => {
  const s = Math.max(0, Math.min(10, score)) / 10;
  const hue = s * 120;
  return `hsl(${hue}, 80%, 50%)`;
};
