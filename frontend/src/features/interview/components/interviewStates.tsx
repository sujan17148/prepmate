import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { extractError } from '@/utility/extractError';
import { Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface CenteredLoaderProps {
  title: string;
  subtitle?: string;
}

export const CenteredLoader = ({ title, subtitle }: CenteredLoaderProps) => (
  <div className="min-h-screen max-w-5xl mx-auto flex flex-col items-center justify-center gap-2 text-center px-4">
    <Loader className="size-5 animate-spin" />
    <p className="font-medium">{title}</p>
    {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
  </div>
);

interface FailedStateProps {
  message: string;
  isLoading?: boolean;
  refetch?: () => void;
}

export const FailedState = ({ message, refetch, isLoading = false }: FailedStateProps) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen max-w-5xl mx-auto py-10 flex flex-col items-center justify-center gap-4 text-center px-4">
      <p className="text-muted-foreground text-lg">{message}</p>

      <div className="flex gap-3 flex-wrap justify-center">
        <Button variant="outline" onClick={() => navigate('/dashboard')}>
          Go to Dashboard
        </Button>

        {refetch && (
          <Button onClick={refetch} disabled={isLoading}>
            {isLoading ? 'Retrying...' : 'Retry'}
          </Button>
        )}
      </div>
    </div>
  );
};

interface ErrorStateProps {
  error: unknown;
  title?: string;
}

export const ErrorState = ({ error, title }: ErrorStateProps) => (
  <div className="min-h-screen max-w-5xl mx-auto py-10 px-4">
    <Alert variant="destructive">
      <AlertTitle>{title ?? 'Something went wrong'}</AlertTitle>
      <AlertDescription>{extractError(error)}</AlertDescription>
    </Alert>
  </div>
);

interface AbandonedStateProps {
  onResume?: () => void;
  onRetake?: () => void;
}

export const AbandonedState = ({ onResume, onRetake }: AbandonedStateProps) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen max-w-5xl mx-auto py-10 flex flex-col items-center justify-center gap-4 text-center px-4">
      <h2 className="text-xl font-semibold">Interview Abandoned</h2>

      <p className="text-muted-foreground max-w-md">
        It looks like this interview was ended before completion. You can resume where you left off,
        retake it from the beginning, or return to your dashboard.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-md">
        {onResume && <Button onClick={onResume}>Resume Interview</Button>}

        {onRetake && (
          <Button variant="destructive" onClick={onRetake}>
            Retake Interview
          </Button>
        )}

        <Button
          variant="secondary"
          onClick={() => navigate('/dashboard')}
          className="md:col-span-2"
        >
          Go to Dashboard
        </Button>
      </div>

      {onRetake && (
        <p className="text-xs text-muted-foreground mt-2">
          Retaking the interview will erase your previous progress.
        </p>
      )}
    </div>
  );
};
