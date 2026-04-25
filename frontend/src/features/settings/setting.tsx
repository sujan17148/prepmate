import ChangePasswordSection from '@/features/settings/components/changePasswordSection';
import ProfileInfoSection from '@/features/settings/components/profileInfoSection';
import ProfilePictureSection from '@/features/settings/components/profilePictureSection';

export default function Settings() {
  return (
    <div className="max-w-3xl mx-auto space-y-8 py-5 px-3">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your profile and account preferences.</p>
      </div>
      <ProfilePictureSection />
      <ProfileInfoSection />
      <ChangePasswordSection />
    </div>
  );
}
