export const getScoreBadgeClassName = (overallScore: number): string => {
  switch (true) {
    case overallScore <= 2.5:
      return 'bg-red-500 text-white';
    case overallScore <= 5:
      return 'bg-yellow-500 text-white';
    case overallScore <= 7.5:
      return 'bg-blue-500 text-white';
    case overallScore <= 10:
      return 'bg-green-500 text-white';
    default:
      return 'bg-gray-500 text-white';
  }
};
