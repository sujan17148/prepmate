import { Button } from '@/components/ui/button';
import DemoSection from '@/features/public/pages/components/demo-section';
import Features from '@/features/public/pages/components/features';
import HeroSection from '@/features/public/pages/components/hero-section';
import HowItWorks from '@/features/public/pages/components/how-it-works';
import ResumeGapAnalysis from '@/features/public/pages/components/resumse-section';
import { CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <DemoSection />
      <ResumeGapAnalysis />
      <HowItWorks />
      <Features />

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="gradient-primary rounded-2xl p-10 md:p-16 text-center">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-primary-foreground mb-4">
              Ready to Crush Your Next Interview?
            </h2>
            <p className="text-primary-foreground/80 text-lg mb-8 max-w-xl mx-auto">
              Join thousands of candidates who prepared smarter with Prepmate.
            </p>
            <Link to="/auth/register">
              <Button size="lg" variant="secondary" className="text-base px-8 font-semibold">
                Get Started — It's Free
                <CheckCircle2 className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
