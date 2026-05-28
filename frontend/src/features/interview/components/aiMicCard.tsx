import { Card } from '@/components/ui/card';
import type { InterviewVoiceStatus } from '@/hooks/useInterviewSocket';
import { Mic } from 'lucide-react';

interface AiMicCardProps {
  voiceStatus: InterviewVoiceStatus;
}

export default function AiMicCard({ voiceStatus }: AiMicCardProps) {
  const active = voiceStatus === 'speaking';

  return (
    <Card className="flex flex-col items-center justify-center gap-2">
      <div className="relative w-28 h-28 rounded-full border-primary border-2 text-secondary-foreground">
        {active && (
          <>
            <span className="wave opacity-30" />
            <span className="wave delay opacity-20" />
          </>
        )}
        <div className="relative capitalize font-bold z-10 w-full h-full rounded-full overflow-hidden flex flex-col items-center justify-center">
          <Mic className="text-primary size-8" strokeWidth={2} />
        </div>
      </div>
      <div className="space-y-2 text-secondary text-center">
        <p className="font-semibold text-primary text-lg">System</p>
        {voiceStatus === 'speaking' && <p>Speaking...</p>}
        {voiceStatus === 'listening' && <p>Listening...</p>}
      </div>
    </Card>
  );
}
