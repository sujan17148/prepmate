import { useEffect } from 'react';
// import { useBlocker } from 'react-router-dom';

interface UseInterviewGuardOptions {
  isActive: boolean; 
  onEnd: () => void; 
  apiEndpoint: string; 
}

export const useInterviewGuard = ({
  isActive,
  onEnd,
  apiEndpoint,
}: UseInterviewGuardOptions) => {
  // tab close, refresh, browser close
  useEffect(() => {
    if (!isActive) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      navigator.sendBeacon(apiEndpoint);
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isActive, apiEndpoint]);

  // tab switch, minimize
  useEffect(() => {
    if (!isActive) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        navigator.sendBeacon(apiEndpoint);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isActive, apiEndpoint]);

  // network down
  useEffect(() => {
    if (!isActive) return;

    window.addEventListener('offline', onEnd);
    return () => window.removeEventListener('offline', onEnd);
  }, [isActive, onEnd]);

  // // react router navigation away
  // const blocker = useBlocker(isActive);

  // useEffect(() => {
  //   if (blocker.state !== 'blocked') return;
  //   onEnd();
  //   blocker.proceed();
  // }, [blocker.state]);
};
