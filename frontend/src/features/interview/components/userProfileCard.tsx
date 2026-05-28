import { Card } from '@/components/ui/card';
import { useAuthContext } from '@/context/authContext';
import type { InterviewVoiceStatus } from '@/hooks/useInterviewSocket';

interface UserProfileCardProps {
  voiceStatus: InterviewVoiceStatus;
}

export default function UserProfileCard({ voiceStatus }: UserProfileCardProps) {
  const { currentUser } = useAuthContext();
  const active = voiceStatus === 'listening';
  const initials = `${currentUser?.firstName[0]}${currentUser?.lastName[0]}`;

  return (
    <Card className="flex flex-col items-center justify-center gap-2">
      <div className="relative w-28 h-28 rounded-full bg-primary text-secondary-foreground">
        {active && (
          <>
            <span className="wave opacity-30" />
            <span className="wave delay opacity-20" />
          </>
        )}
        <div className="relative z-10 w-full h-full rounded-full overflow-hidden flex flex-col items-center justify-center">
          {currentUser?.avatarUrl ? (
            <img
              src={currentUser?.avatarUrl}
              alt="User avatar"
              className="w-full h-full object-cover border-3 rounded-full border-primary"
            />
          ) : (
            <span className="text-2xl font-semibold">{initials.toUpperCase()}</span>
          )}
        </div>
      </div>
      <div className="text-secondary text-center">
        <p className="font-semibold text-primary text-lg">You</p>
        {voiceStatus === 'speaking' && <p>Waiting for system...</p>}
        {voiceStatus === 'listening' && <p>Speaking...</p>}
        {voiceStatus === 'processing' && <p>Processing your answer…</p>}
      </div>
    </Card>
  );
}
