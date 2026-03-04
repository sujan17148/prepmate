import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { QuestionAnswer } from '@/api/feedback';

interface QAAccordionProps {
  items: QuestionAnswer[];
}

export const QAAccordion = ({ items }: QAAccordionProps) => {
  if (!items.length) {
    return (
      <p className="text-sm text-muted-foreground">No answers were recorded for this interview.</p>
    );
  }

  return (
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
              {qa.question}
            </span>
          </AccordionTrigger>

          <AccordionContent className="px-4 text-sm text-muted-foreground leading-relaxed text-left">
            <span className="font-medium">Answer:</span> {qa.answer || 'No answer provided.'}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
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
