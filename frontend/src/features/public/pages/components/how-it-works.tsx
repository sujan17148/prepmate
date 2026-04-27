import { BarChart3, BrainCircuit, Upload } from 'lucide-react';

export default function HowItWorks() {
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
  return (
    <section className="py-20  border-y border-border">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14">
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
  );
}
