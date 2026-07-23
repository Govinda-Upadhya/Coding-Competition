import React from 'react';
import { Rocket, Code2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Hero() {
  const navigate = useNavigate();
  return (
    <section className="relative w-full min-h-[80vh] flex items-center justify-center bg-[#020617] overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-transparent to-transparent blur-3xl opacity-30" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        {/* Top badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1 mb-6 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-xs">
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
          Round #128 is live · 1,284 coders competing
        </div>

        {/* Heading */}
        <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight">
          Where coders{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
            compete
          </span>{' '}
          <br />
          and the best rise.
        </h1>

        {/* Subtext */}
        <p className="mt-6 text-gray-400 text-lg max-w-2xl mx-auto">
          CodeArena is a competitive programming platform built for speed,
          fairness, and the thrill of climbing the leaderboard. Solve problems,
          submit solutions, and prove your craft.
        </p>

        {/* Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => navigate('/participant/signIn')}
            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white font-medium transition shadow-lg shadow-emerald-500/20"
          >
            <Rocket className="w-4 h-4" />
            Sign in as Participant
          </button>

          <button
            onClick={() => navigate('/admin/signIn')}
            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0f172a] hover:bg-[#1e293b] text-gray-200 font-medium transition border border-gray-800"
          >
            <Code2 className="w-4 h-4" />
            Sign in as Organizer
          </button>
        </div>
      </div>
    </section>
  );
}
