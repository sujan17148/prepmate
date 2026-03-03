import React from 'react';

interface ScoreRingProps {
  score: number;
  size?: number; 
  strokeWidth?: number;
}

export const ScoreRing: React.FC<ScoreRingProps> = ({ score, size = 100, strokeWidth = 10 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(10, score)) / 10; // convert 0-10 to 0-1
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <svg width={size} height={size}>
      {/* Background ring */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="var(--muted)"
        strokeWidth={strokeWidth}
        fill="none"
      />
      {/* Progress ring */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="var(--primary)" 
        strokeWidth={strokeWidth}
        fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
};
