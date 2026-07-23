import React from 'react';
import { Play, Calendar, Layers } from 'lucide-react';

type Props = {
  title: string;
  startTime: string;
  endTime: string;
  rounds?: number;
  onStart?: () => void;
};

const getStatus = (start: string, end: string) => {
  const now = new Date();
  const s = new Date(start);
  const e = new Date(end);

  if (now < s)
    return { label: 'Upcoming', color: 'bg-yellow-100 text-yellow-700' };
  if (now > e) return { label: 'Ended', color: 'bg-gray-200 text-gray-700' };
  return { label: 'Live', color: 'bg-green-100 text-green-700' };
};

const CompetitionCardParticipant: React.FC<Props> = ({
  title,
  startTime,
  endTime,
  rounds,
  onStart,
}) => {
  const status = getStatus(startTime, endTime);

  const isLive = status.label === 'Live';

  return (
    <div className="group relative w-full max-w-md rounded-2xl bg-white border border-gray-200 p-5 shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      {/* Gradient Accent */}
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-t-2xl" />

      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <h2 className="text-lg font-semibold text-gray-800 group-hover:text-indigo-600 transition">
          {title}
        </h2>

        <span
          className={`text-xs px-2 py-1 rounded-full font-medium ${status.color}`}
        >
          {status.label}
        </span>
      </div>

      {/* Time */}
      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
        <Calendar size={16} className="text-indigo-500" />
        <span className="leading-tight">
          {new Date(startTime).toLocaleString()}
          <br />
          <span className="text-gray-400 text-xs">
            → {new Date(endTime).toLocaleString()}
          </span>
        </span>
      </div>

      {/* Rounds */}
      <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
        <Layers size={16} className="text-purple-500" />
        <span className="font-medium">{rounds} Rounds</span>
      </div>

      {/* Action */}
      <div className="flex justify-end">
        <button
          onClick={onStart}
          disabled={!isLive}
          className={`flex items-center gap-2 px-4 py-2 text-sm rounded-lg text-white transition-all 
            ${
              isLive
                ? 'bg-green-500 hover:bg-green-600 hover:scale-105 active:scale-95'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
        >
          <Play size={16} />
          {isLive ? 'Start Solving' : status.label}
        </button>
      </div>
    </div>
  );
};

export default CompetitionCardParticipant;
