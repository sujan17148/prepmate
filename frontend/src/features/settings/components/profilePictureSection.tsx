import { uploadProfile, type AuthUser } from '@/api/auth';
import { useAuthContext } from '@/context/authContext';
import { APP_QUERY_KEYS } from '@/lib/queryKeys';
import { queryClient } from '@/services/queryClient';
import { useMutation } from '@tanstack/react-query';
import { Camera, User } from 'lucide-react';

type UploadUserProfileContext = {
  previousUser: AuthUser;
  tempUrl: string;
};

export default function ProfilePictureSection() {
  const { currentUser } = useAuthContext();
  const uploadProfilePictureMutation = useMutation({
    mutationFn: (file: File) => uploadProfile(file, currentUser?.avatarPublicId || ' '),
    onMutate: async (file: File): Promise<UploadUserProfileContext> => {
      if (!currentUser) throw new Error('User not found');
      const previousUser = queryClient.getQueryData<AuthUser>(APP_QUERY_KEYS.auth.me);
      if (!previousUser) throw new Error('No cached user found');
      const tempUrl = URL.createObjectURL(file);

      queryClient.setQueryData<AuthUser>(APP_QUERY_KEYS.auth.me, (old) => {
        if (!old) return old;
        return {
          ...old,
          avatarUrl: tempUrl,
        };
      });
      return { previousUser, tempUrl };
    },
    onError: (_err, _file, context) => {
      if (context?.previousUser) {
        queryClient.setQueryData(APP_QUERY_KEYS.auth.me, context.previousUser);
      }
    },

    onSuccess: (data) => {
      queryClient.setQueryData<AuthUser>(APP_QUERY_KEYS.auth.me, (old) => {
        if (!old) return old;
        return {
          ...old,
          avatarUrl: data.avatarUrl,
          avatarPublicId: data.avatarPublicId,
        };
      });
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
  return (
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
              <span className="uppercase">
                {currentUser?.firstName[0]}
                {currentUser?.lastName[0]}
              </span>
            )}
          </div>
          <label className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-card border border-border cursor-pointer hover:bg-accent transition-colors">
            <Camera className="h-3.5 w-3.5 text-muted-foreground" />
            <input type="file" accept="image/*" className="hidden" onChange={handleProfileUpload} />
          </label>
        </div>
        <div>
          <p className="font-medium text-sm">Upload a new photo</p>
          <p className="text-xs text-muted-foreground mt-1">JPG, PNG or GIF. Max 2MB.</p>
        </div>
      </div>
    </div>
  );
}
