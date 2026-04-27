import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { getSeniorityLevel } from '@/utility/getSeniorityLevel';
import { Briefcase, TrendingUp } from 'lucide-react';

interface RoleSummaryCardProps {
  primaryRole: string;
  yearsOfExperience: number;
}

export const RoleSummaryCard = ({ primaryRole, yearsOfExperience }: RoleSummaryCardProps) => {
  return (
    <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
      <Card>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0">
              <Briefcase className="h-7 w-7 text-primary" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Best-fit Role
              </p>
              <h2 className="text-xl font-display font-bold leading-tight">{primaryRole}</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Inferred from your resume by our skill gap engine
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-secondary/20 to-secondary/5 flex items-center justify-center shrink-0">
              <TrendingUp className="h-7 w-7 text-secondary" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Experience
              </p>
              <div className="flex items-baseline gap-2">
                <h2 className="text-xl font-display font-bold leading-tight">
                  {yearsOfExperience} {yearsOfExperience === 1 ? 'year' : 'years'}
                </h2>
                <Badge
                  variant="outline"
                  className="bg-secondary/10 text-secondary border-secondary/20"
                >
                  {getSeniorityLevel(yearsOfExperience)}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Estimated seniority based on your background
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
