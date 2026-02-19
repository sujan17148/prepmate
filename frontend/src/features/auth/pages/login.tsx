import { Eye, EyeOff, Loader, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  fetchCurrentUser,
  login,
  setCurrentAccessToken,
  type AuthToken,
  type LoginCredentials,
} from '@api/auth';
import { useAuthContext } from '@/context/authContext';
import { extractError } from '@/utility/extractError';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import TaskInput from '@/components/ui/taskInput';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

const formSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

interface LoginFormData {
  email: string;
  password: string;
}

const defaultLoginFormData: LoginFormData = {
  email: '',
  password: '',
};

export default function Login() {
  const { setAuthTokens, setCurrentUser } = useAuthContext();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: defaultLoginFormData,
  });

  const submitLoginForm = async (data: LoginFormData) => {
    setError(null);
    try {
      const loginPayload: LoginCredentials = { email: data.email, password: data.password };
      const token: AuthToken = await login(loginPayload);
      setAuthTokens(token);
      setCurrentAccessToken(token.accessToken);
      const currentUser = await fetchCurrentUser();
      setCurrentUser(currentUser);
      reset();
      navigate('/dashboard');
    } catch (err) {
      reset({ password: '' });
      setError(extractError(err));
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
        <h1 className="text-2xl font-display font-bold text-center mb-1">Welcome back</h1>
        <p className="text-sm text-muted-foreground text-center mb-6">
          Log in to your Prepmate account
        </p>

        {/* Alert for error */}
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertTitle>Unable to Login</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form className="space-y-4" onSubmit={handleSubmit(submitLoginForm)}>
          <TaskInput
            label="Email"
            placeholder="you@example.com"
            {...register('email')}
            error={errors.email?.message}
          />
          <div className="relative">
            <TaskInput
              label="Password"
              type={isPasswordVisible ? 'text' : 'password'}
              {...register('password')}
              error={errors.password?.message}
            />
            <button
              type="button"
              onClick={() => setIsPasswordVisible((prev) => !prev)}
              className="absolute top-8 right-2"
            >
              {isPasswordVisible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>

          <div className="flex items-center justify-end">
            <Link to="/auth/forgot-password" className="text-sm text-primary hover:underline">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <div className="flex gap-2 items-center">
                <Loader className="animate-spin" />
                Submitting...
              </div>
            ) : (
              'Log in'
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don't have an account?{' '}
          <Link to="/auth/register" className="text-primary font-medium hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
