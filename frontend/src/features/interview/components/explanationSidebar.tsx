import { explainQuestion, type QuestionAnswer } from '@/api/feedback';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { Lightbulb, RotateCcw } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { extractError } from '@/utility/extractError';
import { APP_QUERY_KEYS } from '@/lib/queryKeys';

interface Props {
  selected: QuestionAnswer | null;
  role: string;
  difficultyLevel: string;
  onClose: () => void;
}

export const ExplanationSidebar = ({ selected, role, difficultyLevel, onClose }: Props) => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: APP_QUERY_KEYS.explanation.list(selected?.questionText ?? ''),
    queryFn: () =>
      explainQuestion({
        questionText: selected!.questionText,
        answerText: selected!.answerText,
        role,
        difficultyLevel,
      }),
    enabled: !!selected,
    staleTime: Infinity,
    gcTime: 1000 * 60 * 30,
    retry: 1,
  });

  return (
    <Sheet open={!!selected} onOpenChange={onClose}>
      <SheetContent className="flex flex-col gap-0 p-0 overflow-hidden">
        <SheetHeader className="px-6 py-5 border-b bg-muted/40">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-primary/10">
              <Lightbulb className="size-4 text-primary" />
            </div>
            <SheetTitle className="text-base">Ideal Answer</SheetTitle>
          </div>
          <SheetDescription className="text-sm leading-relaxed mt-2 text-left line-clamp-3">
            {selected?.questionText}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {isLoading && <ExplanationSkeleton />}

          {error && (
            <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
              <Alert variant="destructive">
                <AlertTitle className="text-left">Unable to load explanation</AlertTitle>
                <AlertDescription>{extractError(error)}</AlertDescription>
              </Alert>
              <Button size="sm" variant="outline" onClick={() => refetch()}>
                <RotateCcw className="size-3.5 mr-1.5" />
                Retry
              </Button>
            </div>
          )}

          {data && (
            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Expected Answer
              </p>
              <div className="rounded-lg border bg-muted/30 p-4">
                <p className="text-sm leading-relaxed">{data.explanation}</p>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t bg-muted/20">
          <p className="text-xs text-muted-foreground">
            AI-generated explanation based on your answer and role level.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
};

function ExplanationSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-3 w-24 bg-muted rounded animate-pulse" />
      <div className="rounded-lg border bg-muted/30 p-4 space-y-2 animate-pulse">
        <div className="h-3 w-full bg-muted rounded" />
        <div className="h-3 w-5/6 bg-muted rounded" />
        <div className="h-3 w-full bg-muted rounded" />
        <div className="h-3 w-4/6 bg-muted rounded" />
        <div className="h-3 w-5/6 bg-muted rounded" />
        <div className="h-3 w-3/6 bg-muted rounded" />
      </div>
    </div>
  );
}
