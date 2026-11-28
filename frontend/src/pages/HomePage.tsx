import React from 'react';

/**
 * HomePage Container:
 * Modular landing entry point for the public portfolio.
 */
export const HomePage: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return <div className="relative min-h-screen">{children}</div>;
};
