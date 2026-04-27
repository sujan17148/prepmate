import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, X, ArrowLeftRight } from 'lucide-react';

const ResumeGapAnalysis = () => {
  return (
    <section className="w-full bg-white px-4 py-12 md:py-20">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        <div className="text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-bold">Gap Detection</h1>
          <p className='max-w-sm'>Instantly visualize what skills you have vs. what the job requires</p>
        </div>

        <div className="relative flex justify-center">
          <div className="flex flex-col sm:flex-row gap-6 items-stretch relative w-full">
            <Card className="flex-1">
              <CardHeader>
                <CardTitle>Resume</CardTitle>
                <CardDescription>Your skills</CardDescription>
              </CardHeader>

              <CardContent className="space-y-3">
                {['Python', 'SQL', 'Excel'].map((skill) => (
                  <div
                    key={skill}
                    className="flex items-center justify-between bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg border border-emerald-100"
                  >
                    <div className="flex items-center gap-2">
                      <Check size={16} />
                      <span className="font-medium">{skill}</span>
                    </div>
                    <Check size={16} className="opacity-50" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="flex-1">
              <CardHeader>
                <CardTitle>Job</CardTitle>
                <CardDescription className="text-destructive">Missing skills</CardDescription>
              </CardHeader>

              <CardContent className="space-y-3">
                {['ML', 'Cloud', 'SQL'].map((skill) => (
                  <div
                    key={skill}
                    className="flex items-center gap-2 bg-rose-50 text-rose-700 px-4 py-2 rounded-lg border border-rose-100"
                  >
                    <X size={16} />
                    <span className="font-medium">{skill}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
              <div className="bg-primary p-3 rounded-full border-4 border-white shadow-lg text-white">
                <ArrowLeftRight size={22} strokeWidth={2.5} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ResumeGapAnalysis;
