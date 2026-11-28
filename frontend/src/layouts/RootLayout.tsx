import React from 'react';

export const RootLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#050807] text-zinc-100 selection:bg-emerald-500 selection:text-black">
      {children}
    </div>
  );
};
