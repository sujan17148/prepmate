import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { type QuestionAnswer } from '@/api/feedback';
import { Button } from '@/components/ui/button';
import { Lightbulb } from 'lucide-react';
import { useState } from 'react';
import { ExplanationSidebar } from '@/features/interview/components/explanationSidebar';

interface QAAccordionProps {
  items: QuestionAnswer[];
  role: string;
  difficultyLevel: string;
}

export const QAAccordion = ({ items, role, difficultyLevel }: QAAccordionProps) => {
  const [selected, setSelected] = useState<QuestionAnswer | null>(null);

  if (!items.length) {
    return (
      <p className="text-sm text-muted-foreground">No answers were recorded for this interview.</p>
    );
  }

  return (
    <>
      <Accordion type="single" collapsible className="w-full space-y-2">
        {items.map((qa, index) => (
          <AccordionItem
            key={index}
            value={`qa-${index}`}
            className="border border-border rounded-lg"
          >
            <AccordionTrigger className="flex justify-between items-center font-medium px-4">
              <span className="text-left">
                <span className="mr-2 text-muted-foreground">Q{index + 1}:</span>
                {qa.questionText}
              </span>
            </AccordionTrigger>

            <AccordionContent className="px-4 text-sm text-muted-foreground leading-relaxed text-left flex gap-2 justify-between">
              <div>
                <span className="font-medium">Your Answer:</span>{' '}
                {qa.answerText || 'No answer provided.'}
              </div>
              <Button size="xs" onClick={() => setSelected(qa)}>
                <Lightbulb /> Learn more
              </Button>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <ExplanationSidebar
        selected={selected}
        role={role}
        difficultyLevel={difficultyLevel}
        onClose={() => setSelected(null)}
      />
    </>
  );
};

export const QASkeleton = () => {
  return (
    <div className="rounded-lg border border-border p-4 space-y-2 animate-pulse bg-gray-100 dark:bg-gray-800">
      <div className="h-4 w-3/4 bg-gray-300 dark:bg-gray-700 rounded" />
      <div className="h-3 w-full bg-gray-300 dark:bg-gray-700 rounded" />
      <div className="h-3 w-5/6 bg-gray-300 dark:bg-gray-700 rounded" />
    </div>
  );
};
