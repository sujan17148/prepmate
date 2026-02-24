import type { VoiceStatus } from '@/hooks/useVoice';
import AppLogo from '@/assets/appLogo.png';

interface AiMicCardProps {
  voiceStatus: VoiceStatus;
}

export default function AiMicCard({ voiceStatus }: AiMicCardProps) {
  const active = voiceStatus === 'speaking';

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-28 h-28 rounded-full bg-secondary  text-secondary-foreground">
        {active && (
          <>
            <span className="wave opacity-30" />
            <span className="wave delay opacity-20" />
          </>
        )}
        <div className="relative z-10 w-full h-full rounded-full overflow-hidden flex flex-col items-center justify-center">
          <img src={AppLogo} alt="applogo" className="h-full w-full" />
        </div>
      </div>
      <div className="h-6 text-secondary">
        {voiceStatus === 'speaking' && <p>Speaking...</p>}
        {voiceStatus === 'listening' && <p>Listening</p>}
      </div>
    </div>
  );
}
