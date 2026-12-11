import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';

export const NotFound = () => {
  useSEO({
    title: '404 — Page Not Found | Genzverse',
    description: 'The page you are looking for could not be found on Genzverse.',
    noIndex: true,
  });

  return (
    <div className="bg-[#08080C] text-white min-h-[80vh] flex flex-col items-center justify-center px-6 py-24 text-center">
      <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FFB6D5] bg-[#FFB6D5]/10 border border-[#FFB6D5]/20 rounded-full px-4 py-1.5 mb-6">
        <Compass size={14} />
        Error 404
      </div>
      <h1 className="font-unbounded text-4xl sm:text-6xl font-black uppercase tracking-tight mb-4">
        Route Not <span className="text-[#FFB6D5]">Found.</span>
      </h1>
      <p className="text-zinc-400 text-sm sm:text-base max-w-md mb-8">
        This page may have moved (for example, our old Zine articles now live under <Link to="/blog" className="text-[#FFB6D5] underline">/blog</Link>).
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-[#FFB6D5] text-[#08080C] font-bold px-6 py-3 rounded-full text-sm hover:bg-white transition-colors"
        >
          <ArrowLeft size={16} /> Back to Home
        </Link>
        <Link
          to="/work"
          className="bg-white/10 text-white font-bold px-6 py-3 rounded-full text-sm hover:bg-white/20 transition-colors"
        >
          Explore Campaigns
        </Link>
        <Link
          to="/blog"
          className="bg-white/10 text-white font-bold px-6 py-3 rounded-full text-sm hover:bg-white/20 transition-colors"
        >
          Read Blog
        </Link>
      </div>
    </div>
  );
};
