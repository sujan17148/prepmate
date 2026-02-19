import type { MetricsCardProps } from '@/components/ui/metricsCard';
import MetricsCard from '@/components/ui/metricsCard';
import { useAuthContext } from '@/context/authContext';
import { Award, BarChart3, Eye, FileCheck, Mic, TrendingUp, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';

const stats: MetricsCardProps[] = [
  {
    title: 'Total Interviews',
    value: 12,
    description: 'Interviews conducted by the user',
    icon: Mic,
    iconClass: 'bg-indigo-500/20 text-indigo-700',
  },
  {
    title: 'Average Score',
    value: '78%',
    description: 'Average score across all interviews',
    icon: TrendingUp,
    iconClass: 'bg-emerald-500/20 text-emerald-700',
  },
  {
    title: 'Resume Uploads',
    value: 5,
    description: 'Total resumes uploaded by the user',
    icon: Eye,
    iconClass: 'bg-amber-500/20 text-amber-700',
  },
  {
    title: 'Skill Rating',
    value: 'B+',
    description: 'AI-assessed skill rating from resumes',
    icon: Award,
    iconClass: 'bg-pink-500/20 text-pink-700',
  },
];

const quickActions = [
  {
    label: 'Start Interview',
    description: 'Practice with AI interviewer',
    icon: Mic,
    to: '/interview',
    gradient: 'gradient-primary',
  },
  {
    label: 'Upload Resume',
    description: 'Analyze & improve your CV',
    icon: Upload,
    to: '/resume-upload',
    gradient: 'gradient-secondary',
  },
  {
    label: 'Build Resume',
    description: 'Create ATS-friendly resume',
    icon: FileCheck,
    to: '/resume-create',
    gradient: 'gradient-primary',
  },
  {
    label: 'View Feedback',
    description: 'Review past performance',
    icon: BarChart3,
    to: '/feedback',
    gradient: 'gradient-secondary',
  },
];

export default function Dashboard() {
  const { currentUser } = useAuthContext();
  return (
    <div className="max-w-7xl py-5 px-3 mx-auto space-y-5">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold">
          Welcome back,
          {currentUser && (
            <span className="capitalize ml-2">
              {currentUser.firstName} {currentUser.lastName} 👋
            </span>
          )}
        </h1>
        <p className="text-muted-foreground mt-1">
          Here's an overview of your interview preparation progress.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-5">
        {stats.map((stat) => {
          return (
            <MetricsCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              description={stat.description}
              icon={stat.icon}
              iconClass={stat.iconClass}
            />
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-display font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <div key={action.label}>
              <Link to={action.to}>
                <div className="group rounded-xl border border-border bg-card p-5 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-0.5 cursor-pointer">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${action.gradient} mb-3`}
                  >
                    <action.icon className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <h3 className="font-semibold text-sm">{action.label}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{action.description}</p>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
