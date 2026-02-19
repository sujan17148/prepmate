import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import TaskInput from '@/components/ui/taskInput';
import { useAuthContext } from '@/context/authContext';
import { login, registerNewUser, type RegisterUserPayload } from '@api/auth';
import { extractError } from '@/utility/extractError';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import * as z from 'zod';

interface RegisterUserFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const defaultRegisterUserFormData: RegisterUserFormData = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
};

const formSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Enter a valid email'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Confirm Password must be at least 8 characters'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export default function Register() {
  const { setCurrentUser, setAuthTokens } = useAuthContext();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: defaultRegisterUserFormData,
  });

  const submitRegisterUserForm = async (data: RegisterUserFormData) => {
    setError(null);
    try {
      const registerUserPayload: RegisterUserPayload = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
      };
      const newUser = await registerNewUser(registerUserPayload);
      const token = await login({ email: data.email, password: data.password });
      setAuthTokens(token);
      setCurrentUser(newUser);
      reset();
      navigate('/dashboard');
    } catch (err) {
      setError(extractError(err));
    }
  };
  return (
    <div className="min-h-[calc(100dvh-64px)] flex items-center justify-center">
      <div className="px-5 min-w-sm ">
        <div className="flex justify-center mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary">
            <Sparkles className="h-6 w-6 text-primary-foreground" />
          </div>
        </div>
        <h1 className="text-2xl font-display font-bold text-center mb-1">Create your account</h1>
        <p className="text-sm text-muted-foreground text-center mb-6">
          Start preparing for interviews today
        </p>

        {/* Alert for error */}
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertTitle>Unable to Register User</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form className="space-y-4" onSubmit={handleSubmit(submitRegisterUserForm)}>
          <TaskInput
            label="First Name"
            placeholder="alex"
            {...register('firstName')}
            error={errors.firstName?.message}
          />

          <TaskInput
            label="Last Name"
            placeholder="parihar"
            {...register('lastName')}
            error={errors.lastName?.message}
          />

          <TaskInput
            label="Email"
            placeholder="example@gmail.com"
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
          <div className="relative">
            <TaskInput
              label="Confirm Password"
              type={isConfirmPasswordVisible ? 'text' : 'password'}
              {...register('confirmPassword')}
              error={errors.confirmPassword?.message}
            />
            <button
              type="button"
              onClick={() => setIsConfirmPasswordVisible((prev) => !prev)}
              className="absolute top-8 right-2"
            >
              {isConfirmPasswordVisible ? (
                <EyeOff className="size-5" />
              ) : (
                <Eye className="size-5" />
              )}
            </button>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <div className="flex gap-2 items-center">
                <Loader className="animate-spin" />
                Submitting...
              </div>
            ) : (
              'Create Account'
            )}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link to="/auth/login" className="text-primary font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
