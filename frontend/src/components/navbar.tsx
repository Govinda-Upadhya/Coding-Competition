import React, { useEffect, useState } from 'react';
import { Code2 } from 'lucide-react';
import axios from 'axios';
import { base_url } from '../lib';
import { useLocation, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const [userExists, setUserExists] = useState<boolean>(false);
   const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="w-full bg-gradient-to-br from-slate-900 via-gray-950 to-black border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        {/* Left Section - Logo + Title */}
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => navigate('/')}
        >
          <div className="bg-emerald-500/10 p-2 rounded-lg transition-all duration-300 group-hover:scale-110 group-hover:bg-emerald-500/20 group-hover:shadow-lg">
            <Code2 className="text-emerald-400 w-5 h-5 transition-all duration-300 group-hover:text-emerald-300 group-hover:brightness-125" />
          </div>

          <div className="flex flex-col leading-tight">
            <span className="text-white font-semibold text-lg group-hover:text-emerald-300 transition">
              CodeArena
            </span>
            <span className="text-gray-400 text-xs tracking-widest group-hover:text-gray-300 transition">
              COMPETE · CODE · CONQUER
            </span>
          </div>
        </div>
        {/* Right Section - Sign In
        <button className="text-gray-300 hover:text-white text-sm font-medium transition">
          Sign in
        </button> */}
      </div>
    </nav>
  );
}
