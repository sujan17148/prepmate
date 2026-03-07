export const getScoreBadgeClassName = (score: number): string => {
  switch (true) {
    case score <= 2.5:
      return 'bg-red-500 text-white';
    case score <= 5:
      return 'bg-yellow-500 text-white';
    case score <= 7.5:
      return 'bg-blue-500 text-white';
    case score <= 10:
      return 'bg-green-500 text-white';
    default:
      return 'bg-gray-500 text-white';
  }
};
