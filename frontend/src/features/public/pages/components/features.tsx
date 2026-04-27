import { FileCheck, FileText, MessageSquare, Mic } from 'lucide-react';

export default function Features() {
  const features = [
    {
      icon: FileText,
      title: 'Smart Resume Analysis',
      description:
        'Upload your resume and get AI-driven insights along with tailored interview questions.',
    },
    {
      icon: Mic,
      title: 'Voice-Based Mock Interviews',
      description:
        'Practice real interview scenarios using voice interaction for a realistic experience.',
    },
    {
      icon: MessageSquare,
      title: 'Instant AI Feedback',
      description: 'Get detailed feedback on your answers, communication, and overall performance.',
    },
    {
      icon: FileCheck,
      title: 'Skill Gap Analysis',
      description:
        'Compare your resume with job descriptions to identify missing skills and improve your chances.',
    },
  ];
  return (
    <section id="features" className="py-15 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            Everything You Need to Prepare
          </h2>
          <p className="text-muted-foreground text-balanced text-lg max-w-2xl mx-auto">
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
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
