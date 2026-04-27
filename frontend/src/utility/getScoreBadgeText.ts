export const getScoreBadgeMatch = (score: number): string => {
  const s = Math.max(0, Math.min(10, score));

  if (s <= 2.5) return 'Low Match';
  if (s <= 5) return 'Fair Match';
  if (s <= 7.5) return 'Strong Match';
  return 'Top Match';
};

export const getScoreBadgeText = (score: number): string => {
  const s = Math.max(0, Math.min(10, score));

  if (s <= 2.5) return 'Needs Improvement';
  if (s <= 5) return 'Fair Performance';
  if (s <= 7.5) return 'Good Performance';
  return 'Excellent Performance';
};
