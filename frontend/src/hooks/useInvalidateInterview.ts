import { APP_QUERY_KEYS } from '@/lib/queryKeys';
import { queryClient } from '@/services/queryClient';
import { useCallback } from 'react';

export const useInvalidateInterviews = () => {
  return useCallback(() => {
    queryClient.invalidateQueries({ queryKey: APP_QUERY_KEYS.interview.root });
  }, []);
};
