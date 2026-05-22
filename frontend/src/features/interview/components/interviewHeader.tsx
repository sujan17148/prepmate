import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Briefcase } from 'lucide-react';

interface InterviewHeaderProps {
  role: string;
  difficulty: string;
  questionCount: number;
  answerCount: number;
  className?: string;
}

export default function InterviewHeader({
  role,
  difficulty,
  questionCount,
  answerCount,
  className = '',
}: InterviewHeaderProps) {
  return (
    <Card className={cn(className)}>
      <CardContent className="flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-3">
          <div className="flex p-2 items-center justify-center rounded-full bg-primary/10">
            <Briefcase className=" size-6 text-primary" strokeWidth={2} />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-muted-foreground">Applied Role</span>
            <span className="text-sm font-bold text-lg md:text-xl text-primary ">{role}</span>
          </div>
        </div>

        <div className="w-px h-7 hidden md:block bg-border mx-1 shrink-0" />

        <div>
          <Badge variant="outline" className="px-4 py-1 bg-primary/10 border-0">
            {difficulty}
          </Badge>
        </div>

        <div className="w-px h-7 hidden md:block bg-border mx-1 shrink-0" />

        <div className="flex items-center gap-2.5">
          <span className="text-sm font-medium text-muted-foreground">
            Question{' '}
            <span className="font-semibold text-foreground">
              {Math.min(answerCount + 1, questionCount)}
            </span>{' '}
            of
            <span className="font-semibold text-foreground"> {questionCount}</span>
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
