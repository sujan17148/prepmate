import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { getScoreColor } from '@/utility/getScoreColor';

interface ScoreRingProps {
  score: number;
  scoreText: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export const ScoreRing: React.FC<ScoreRingProps> = ({
  score,
  size = 180,
  strokeWidth = 15,
  scoreText,
  className = '',
}) => {
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;

  const normalized = Math.max(0, Math.min(10, score)) / 10;

  const startX = center - radius;
  const startY = center;

  const endX = center + radius;
  const endY = center;

  const backgroundArc = `
    M ${startX} ${startY}
    A ${radius} ${radius} 0 0 1 ${endX} ${endY}
  `;

  const arcLength = Math.PI * radius;
  const dashOffset = arcLength * (1 - normalized);

  return (
    <Card className={cn('gap-0 items-center', className)}>
      <p className="text-sm font-bold  text-xl mb-3">Overall Score</p>
      <svg width={size} height={size / 2 + strokeWidth}>
        <path
          d={backgroundArc}
          stroke="var(--muted)"
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={backgroundArc}
          stroke={getScoreColor(score)}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={arcLength}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
        />
        <text
          x={center}
          y={center - 40}
          textAnchor="middle"
          fontSize="30"
          fill="var(--foreground)"
          fontWeight="600"
        >
          {score}
        </text>

        <text
          x={center}
          y={center - 20}
          textAnchor="middle"
          fontSize="15"
          fill="var(--muted-foreground)"
        >
          out of {10}
        </text>
      </svg>
      <Badge style={{ backgroundColor: getScoreColor(score) }}  className="-mt-5 border-0 font-semibold">
        {scoreText}
      </Badge>
    </Card>
  );
};
