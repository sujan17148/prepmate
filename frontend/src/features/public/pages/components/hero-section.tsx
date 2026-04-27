import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HeroSection() {
  return (
    <section className="gradient-hero">
      <div className="container mx-auto px-4 py-20 md:py-30">
        <div className="max-w-3xl mx-auto text-center">
          <div>
            <Badge
              variant="secondary"
              className="mb-6 px-4 py-1 text-sm font-medium bg-primary/10 text-primary border-0"
            >
              <Sparkles className="w-3 h-3" /> AI-Powered Interview Prep
            </Badge>
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-extrabold tracking-tight mb-6 text-foreground">
            Ace Your Next Interview with <span className="text-primary">AI Confidence</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Practice with realistic AI mock interviews, get instant feedback, and build the
            confidence you need to land your dream job.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/interview/schedule">
              <Button
                size="lg"
                className="gradient-primary text-primary-foreground shadow-primary hover:opacity-90 transition-opacity text-base px-8"
              >
                Start Practicing Free
                <ChevronRight strokeWidth={3} />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
