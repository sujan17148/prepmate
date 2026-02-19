import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowRight,
  Award,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  FileCheck,
  FileText,
  MessageSquare,
  Mic,
  Star,
  Upload,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const features = [
  {
    icon: FileText,
    title: 'Smart Resume Upload',
    description:
      'Upload your resume and get AI-powered analysis with tailored interview questions.',
  },
  {
    icon: Mic,
    title: 'AI Mock Interview',
    description:
      'Practice with our AI interviewer using voice interaction for a realistic experience.',
  },
  {
    icon: MessageSquare,
    title: 'Instant Feedback',
    description: 'Receive detailed feedback on your answers, confidence, and communication skills.',
  },
  {
    icon: FileCheck,
    title: 'ATS Resume Builder',
    description: 'Generate industry-standard, ATS-friendly resumes with our smart builder.',
  },
];

const stats = [
  { value: '50K+', label: 'Mock Interviews', icon: Mic },
  { value: '12K+', label: 'Users', icon: Users },
  { value: '95%', label: 'Success Rate', icon: Award },
];

const workingProcess = [
  {
    step: '01',
    icon: Upload,
    title: 'Upload Your Resume',
    description:
      'Drop your resume and our AI instantly analyzes it to generate tailored interview questions for your target role.',
  },
  {
    step: '02',
    icon: BrainCircuit,
    title: 'Practice with AI',
    description:
      'Engage in a realistic voice-based mock interview. Our AI adapts questions based on your responses in real time.',
  },
  {
    step: '03',
    icon: BarChart3,
    title: 'Get Actionable Feedback',
    description:
      'Receive a detailed report scoring your confidence, communication, and technical accuracy with tips to improve.',
  },
];
const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Software Engineer at Google',
    text: 'Prepmate helped me ace my technical interviews. The AI feedback was incredibly detailed and actionable.',
    rating: 5,
  },
  {
    name: 'Michael Okafor',
    role: 'Product Manager at Meta',
    text: 'The voice simulation felt so real! I was much more confident walking into my actual interview.',
    rating: 5,
  },
  {
    name: 'Emily Rodriguez',
    role: 'Data Scientist at Netflix',
    text: 'The resume analysis feature helped me tailor my resume perfectly. Got callbacks from 4 out of 5 companies.',
    rating: 5,
  },
];
export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="gradient-hero">
        <div className="container mx-auto px-4 py-25 md:py-40">
          <div className="max-w-3xl mx-auto text-center">
            <div>
              <Badge
                variant="secondary"
                className="mb-6 px-4 py-1.5 text-sm font-medium bg-primary/10 text-primary border-0"
              >
                🚀 AI-Powered Interview Prep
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
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="outline" className="text-base px-8">
                  See How It Works
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col items-center text-center">
                <stat.icon className="h-6 w-6 text-primary mb-2" />
                <span className="text-3xl font-display font-bold text-foreground">
                  {stat.value}
                </span>
                <span className="text-sm text-muted-foreground">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Everything You Need to Prepare
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              From resume analysis to live AI interviews, Prepmate has you covered at every step.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-xl border border-border bg-card p-6 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4 group-hover:bg-primary/15 transition-colors">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-card border-y border-border">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <Badge variant="outline" className="mb-4 px-3 py-1 text-xs font-medium">
              Simple Process
            </Badge>
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Go from resume to interview-ready in three simple steps.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {workingProcess.map((item) => (
              <div key={item.step} className="relative text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary mb-5 shadow-primary">
                  <item.icon className="h-7 w-7 text-primary-foreground" />
                </div>
                <span className="block text-xs font-bold text-primary tracking-widest uppercase mb-2">
                  Step {item.step}
                </span>
                <h3 className="font-display font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 bg-card border-y border-border">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Loved by Job Seekers
            </h2>
            <p className="text-muted-foreground text-lg">
              Hear from people who landed their dream roles.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.name}
                className="rounded-xl border border-border bg-background p-6 shadow-card"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-sm text-foreground mb-4 leading-relaxed">"{testimonial.text}"</p>
                <div>
                  <p className="font-semibold text-sm">{testimonial.name}</p>
                  <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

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
