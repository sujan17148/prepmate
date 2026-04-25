import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { changePassword } from '@/api/auth';
import { useAuthContext } from '@/context/authContext';
import TaskInput from '@/components/ui/taskInput';
import { Button } from '@/components/ui/button';
import { extractError } from '@/utility/extractError';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';

export default function ChangePasswordSection() {
  const { currentUser } = useAuthContext();

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const changePasswordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      toast.success('Password updated successfully');
      setFormError(null);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    },
    onError: (err) => {
      setFormError(extractError(err) || 'Something went wrong');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (newPassword.length < 6) {
      setFormError('New password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setFormError('New password and confirm password must be the same.');
      return;
    }

    changePasswordMutation.mutate({
      email: currentUser!.email,
      oldPassword,
      newPassword,
    });
  };

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-card">
      <h2 className="mb-4">Change Password</h2>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {formError && (
          <Alert variant="destructive">
            <AlertTitle>Unable to change password</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <div className="relative">
          <TaskInput
            label="Current Password"
            type={showOld ? 'text' : 'password'}
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
          />
          <span
            onClick={() => setShowOld(!showOld)}
            className="absolute right-3 top-8 cursor-pointer"
          >
            {showOld ? <EyeOff size={16} /> : <Eye size={16} />}
          </span>
        </div>

        <div className="relative">
          <TaskInput
            label="New Password"
            type={showNew ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <span
            onClick={() => setShowNew(!showNew)}
            className="absolute right-3 top-8 cursor-pointer"
          >
            {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
          </span>
        </div>

        <div className="relative">
          <TaskInput
            label="Confirm New Password"
            type={showConfirm ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <span
            onClick={() => setShowConfirm(!showConfirm)}
            className="absolute right-3 top-8 cursor-pointer"
          >
            {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
          </span>
        </div>

        <Button disabled={changePasswordMutation.isPending}>
          {changePasswordMutation.isPending ? 'Saving...' : 'Update Password'}
        </Button>
      </form>
    </div>
  );
}
