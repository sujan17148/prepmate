import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { extractError } from '@/utility/extractError';
import { Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const LoadingState = () => (
  <div className="min-h-screen flex items-center justify-center gap-1">
    <Loader className="size-5 animate-spin" />
    <p>Setting up your interview...</p>
  </div>
);

export const GeneratingState = () => (
  <div className="min-h-screen max-w-5xl mx-auto flex flex-col items-center justify-center">
    <Loader className="animate-spin" />
    <p className="text-sm text-muted-foreground font-medium">Generating interview questions...</p>
  </div>
);

interface FailedStateProps {
  refetch: () => void;
}

export const FailedState = ({ refetch }: FailedStateProps) => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen max-w-5xl mx-auto py-10 flex flex-col items-center justify-center gap-4">
      <p className="text-center text-muted-foreground text-lg">
        We weren’t able to prepare your interview questions this time. This can happen due to a
        temporary issue.
      </p>
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => navigate('/dashboard')}>
          Leave Interview
        </Button>
        <Button onClick={refetch}>Retry</Button>
      </div>
    </div>
  );
};
interface ErrorStateProps {
  error: unknown;
}
export const ErrorState = ({ error }: ErrorStateProps) => (
  <div className="min-h-screen max-w-5xl mx-auto py-10">
    <Alert variant="destructive">
      <AlertTitle>Unable to fetch interview questions</AlertTitle>
      <AlertDescription>{extractError(error)}</AlertDescription>
    </Alert>
  </div>
);
