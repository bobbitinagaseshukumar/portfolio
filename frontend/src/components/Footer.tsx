import React from 'react';
import { ArrowUp } from 'lucide-react';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="outro" className="py-12 bg-white border-t border-[#E8E8E8]">
      <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
        
        {/* Left Monogram and Name */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#F7F8FA] border border-[#E8E8E8] flex items-center justify-center text-xs font-bold font-mono text-[#111111]">
            NS
          </div>
          <div>
            <p className="text-sm font-bold text-[#111111]">
              Naga Seshu Kumar
            </p>
            <p className="text-xs text-[#8A8A8A] font-mono">
              B.Tech CSM • Vignan Lara Institute
            </p>
          </div>
        </div>

        {/* Center Note */}
        <div className="text-xs text-[#8A8A8A] text-center font-mono">
          <span>Designed & Engineered with clarity. © {new Date().getFullYear()} Naga Seshu Kumar.</span>
        </div>

        {/* Right: Back to Top Button */}
        <button
          onClick={scrollToTop}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F7F8FA] hover:bg-[#EEEEEE] border border-[#E8E8E8] text-xs font-medium text-[#111111] transition-all cursor-pointer shadow-2xs"
        >
          <span>Back to Top</span>
          <ArrowUp size={13} className="text-[#315EFB]" />
        </button>

      </div>
    </footer>
  );
};

export default Footer;
