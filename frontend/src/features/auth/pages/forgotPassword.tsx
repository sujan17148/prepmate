import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import TaskInput from '@/components/ui/taskInput';
import { extractError } from '@/utility/extractError';
import { ArrowLeft, Loader, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function ForgotPassword() {
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSendMail = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      setIsSubmitting(true);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div className="min-h-[calc(100dvh-64px)] flex items-center justify-center">
      <div className="px-5 min-w-sm">
        <div className="flex justify-center mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary">
            <Sparkles className="h-6 w-6 text-primary-foreground" />
          </div>
        </div>
        <h1 className="text-2xl font-display font-bold text-center mb-1">Reset your password</h1>
        <p className="text-sm text-muted-foreground text-center mb-6">
          Enter your email and we'll send reset instructions
        </p>

        {/* Alert for error */}
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertTitle>Unable to Send Email</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form className="space-y-4" onSubmit={handleSendMail}>
          <TaskInput label="Email" placeholder="you@example.com" name="email" type="email" />
          <Button type="submit" className="w-full mt-2" disabled={isSubmitting}>
            {isSubmitting ? (
              <div className="flex gap-2 items-center">
                <Loader className="animate-spin size-5" />
                Sending...
              </div>
            ) : (
              'Send Reset Instructions'
            )}
          </Button>
        </form>
        <div className="mt-6 text-center">
          <Link
            to="/auth/login"
            className="text-sm text-primary hover:underline inline-flex items-center gap-1"
          >
            <ArrowLeft className="h-3 w-3" />
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
