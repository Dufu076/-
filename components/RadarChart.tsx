
import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
} from 'recharts';
import { QuizScores } from '../types';

interface Props {
  scores: QuizScores;
}

const TalentRadar: React.FC<Props> = ({ scores }) => {
  const data = [
    { subject: '逻辑分析', A: scores.analytical, fullMark: 5 },
    { subject: '创意想象', A: scores.creative, fullMark: 5 },
    { subject: '共情社交', A: scores.emotional, fullMark: 5 },
    { subject: '领导力', A: scores.leadership, fullMark: 5 },
    { subject: '实操能力', A: scores.practical, fullMark: 5 },
  ];

  return (
    <div className="w-full h-64 md:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="#475569" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#e2e8f0', fontSize: 12 }} />
          <Radar
            name="Talent"
            dataKey="A"
            stroke="#eab308"
            fill="#eab308"
            fillOpacity={0.6}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TalentRadar;
