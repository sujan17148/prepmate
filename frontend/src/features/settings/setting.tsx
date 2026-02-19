import { uploadProfile, type AuthUser } from '@/api/auth';
import { Button } from '@/components/ui/button';
import TaskInput from '@/components/ui/taskInput';
import { useAuthContext } from '@/context/authContext';
import { useMutation } from '@tanstack/react-query';
import { Camera, FileText, Lock, Upload, User } from 'lucide-react';
import { useState } from 'react';

type UploadUserProfileContext = {
  previousUser: AuthUser;
  tempUrl: string;
};

export default function Settings() {
  const { currentUser, setCurrentUser } = useAuthContext();
  const [cvFile, setCvFile] = useState<string | null>(null);

  const uploadProfilePictureMutation = useMutation({
    mutationFn: (file: File) => uploadProfile(file,currentUser?.avatarPublicId || " "),
    onMutate: async (file: File): Promise<UploadUserProfileContext> => {
      if (!currentUser) throw new Error('User not found');
      const previousUser = { ...currentUser }; // snapshot before mutation
      const tempUrl = URL.createObjectURL(file);

      // optimistic update
      setCurrentUser((prev) => (prev ? { ...prev, avatarUrl: tempUrl } : prev));

      return { previousUser, tempUrl };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousUser) {
        setCurrentUser(context.previousUser);
      }
    },
    onSettled: (_data, _error, _variables, context) => {
      if (context?.tempUrl) URL.revokeObjectURL(context.tempUrl);
    },
  });

  const handleProfileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadProfilePictureMutation.mutate(file);
    }
  };

  const handleCvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCvFile(file.name);
    }
  };
  return (
    <div className="max-w-3xl mx-auto space-y-8 py-5 px-3">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your profile and account preferences.</p>
      </div>

      {/* Profile Picture */}
      <div>
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="font-display font-semibold flex items-center gap-2 mb-4">
            <User className="h-4 w-4 text-muted-foreground" />
            Profile Picture
          </h2>
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="h-20 w-20 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-2xl font-bold overflow-hidden">
                {currentUser?.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className='uppercase'>
                    {currentUser?.firstName[0]}{currentUser?.lastName[0]}
                  </span>
                )}
              </div>
              <label className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-card border border-border cursor-pointer hover:bg-accent transition-colors">
                <Camera className="h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleProfileUpload}
                />
              </label>
            </div>
            <div>
              <p className="font-medium text-sm">Upload a new photo</p>
              <p className="text-xs text-muted-foreground mt-1">JPG, PNG or GIF. Max 2MB.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Personal Info */}
      <div>
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="font-display font-semibold flex items-center gap-2 mb-4">
            <User className="h-4 w-4 text-muted-foreground" />
            Personal Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TaskInput label="First Name" id="firstName" value={currentUser?.firstName} />
            <TaskInput label="Last Name" id="lastName" value={currentUser?.lastName} />
            <TaskInput label="Email" id="email" value={currentUser?.email} />
          </div>
          <Button
            className="mt-4 gradient-primary text-primary-foreground shadow-primary hover:opacity-90 transition-opacity"
            size="sm"
          >
            Save Changes
          </Button>
        </div>
      </div>

      {/* Change Password */}
      <div>
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="font-display font-semibold flex items-center gap-2 mb-4">
            <Lock className="h-4 w-4 text-muted-foreground" />
            Change Password
          </h2>
          <div className="space-y-4 max-w-md">
            <TaskInput
              label="Password"
              id="currentPassword"
              type="password"
              placeholder="Enter current password"
            />
            <TaskInput
              label="New Password"
              id="newPassword"
              type="password"
              placeholder="Enter new password"
            />
            <TaskInput
              label="Confirm New Password"
              id="confirmPassword"
              type="password"
              placeholder="Confirm new password"
            />
          </div>
          <Button
            className="mt-4 gradient-primary text-primary-foreground shadow-primary hover:opacity-90 transition-opacity"
            size="sm"
          >
            Update Password
          </Button>
        </div>
      </div>

      {/* Upload CV */}
      <div>
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="font-display font-semibold flex items-center gap-2 mb-4">
            <FileText className="h-4 w-4 text-muted-foreground" />
            Upload CV / Resume
          </h2>
          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-8 cursor-pointer hover:border-primary/50 hover:bg-accent/50 transition-all">
            <Upload className="h-8 w-8 text-muted-foreground mb-2" />
            {cvFile ? (
              <p className="text-sm font-medium text-primary">{cvFile}</p>
            ) : (
              <>
                <p className="text-sm font-medium">Drop your CV here or click to browse</p>
                <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX. Max 5MB.</p>
              </>
            )}
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={handleCvUpload}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
