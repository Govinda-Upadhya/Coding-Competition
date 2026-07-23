import React from 'react';
import { Trophy, Zap, Users, ShieldCheck } from 'lucide-react';

const features = [
  {
    icon: Trophy,
    title: 'Live contests',
    desc: 'Join weekly rounds with thousands of coders worldwide.',
  },
  {
    icon: Zap,
    title: 'Instant judging',
    desc: 'Submissions evaluated in milliseconds with detailed verdicts.',
  },
  {
    icon: Users,
    title: 'Real-time leaderboard',
    desc: 'Watch the ranks shift live via Socket.IO updates.',
    highlight: true,
  },
  {
    icon: ShieldCheck,
    title: 'Fair & secure',
    desc: 'Sandboxed execution and anti-cheat baked in.',
  },
];

export default function Features() {
  return (
    <section className="relative w-full bg-[#020617] py-16 overflow-hidden">
      {/* subtle background glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-transparent to-transparent blur-3xl opacity-20" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon;

            return (
              <div
                key={idx}
                className={`group rounded-xl border ${
                  feature.highlight
                    ? 'border-emerald-500/30'
                    : 'border-gray-800'
                } bg-[#020617]/60 backdrop-blur p-6 hover:border-emerald-400/40 transition`}
              >
                {/* Icon */}
                <div className="mb-4 w-10 h-10 flex items-center justify-center rounded-lg bg-emerald-500/10 group-hover:bg-emerald-500/20 transition">
                  <Icon className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition" />
                </div>

                {/* Title */}
                <h3 className="text-white font-semibold text-lg mb-2">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-gray-400 text-sm leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
