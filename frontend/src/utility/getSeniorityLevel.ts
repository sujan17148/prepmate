export const getSeniorityLevel = (years: number): string => {
  if (years < 2) return 'Junior';
  if (years < 5) return 'Mid-level';
  if (years < 8) return 'Senior';
  return 'Staff+';
};
