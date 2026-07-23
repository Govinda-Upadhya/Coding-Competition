import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full bg-[#020617] border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Left */}
        <p className="text-gray-400 text-sm">
          © 2026 CodeArena · Built for competitive coders.
        </p>

        {/* Right */}
        <div className="flex items-center gap-6 text-sm">
          <a href="#" className="text-gray-400 hover:text-white transition">
            Docs
          </a>
          <a href="#" className="text-gray-400 hover:text-white transition">
            Community
          </a>
          <a href="#" className="text-gray-400 hover:text-white transition">
            Privacy
          </a>
        </div>
      </div>
    </footer>
  );
}
