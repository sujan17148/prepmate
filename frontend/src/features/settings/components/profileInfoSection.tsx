import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { changeProfile } from '@/api/auth';
import { useAuthContext } from '@/context/authContext';
import { queryClient } from '@/services/queryClient';
import { APP_QUERY_KEYS } from '@/lib/queryKeys';
import TaskInput from '@/components/ui/taskInput';
import { Button } from '@/components/ui/button';
import { extractError } from '@/utility/extractError';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from 'sonner';

export default function ProfileInfoSection() {
  const { currentUser } = useAuthContext();

  const [firstName, setFirstName] = useState(currentUser?.firstName || '');
  const [lastName, setLastName] = useState(currentUser?.lastName || '');
  const [formError, setFormError] = useState<string | null>(null);

  const changeProfileMutation = useMutation({
    mutationFn: changeProfile,
    onSuccess: (data) => {
      queryClient.setQueryData(APP_QUERY_KEYS.auth.me, data);
      toast.success('Profile updated successfully');
      setFormError(null);
    },
    onError: (err) => {
      setFormError(extractError(err) || 'Something went wrong');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!firstName.trim()) {
      setFormError('First name cannot be empty');
      return;
    }

    if (!lastName.trim()) {
      setFormError('Last name cannot be empty');
      return;
    }

    changeProfileMutation.mutate({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    });
  };

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-card">
      <h2 className="mb-4">Personal Information</h2>

      <form className="grid grid-cols-2 gap-4" onSubmit={handleSubmit}>
        {formError && (
          <div className="col-span-2">
            <Alert variant="destructive">
              <AlertTitle>Unable to update profile</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          </div>
        )}

        <TaskInput
          label="First Name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
        />

        <TaskInput
          label="Last Name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
        />

        <TaskInput label="Email" value={currentUser?.email} readOnly />

        <div className="col-span-2">
          <Button disabled={changeProfileMutation.isPending}>
            {changeProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}
