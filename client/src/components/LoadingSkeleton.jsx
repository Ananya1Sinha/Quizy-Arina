import React from 'react';

const LoadingSkeleton = ({ count = 3, className = '' }) => {
  return (
    <div className={`space-y-3 animate-pulse ${className}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="w-full h-12 bg-slate-800/40 border border-white/5 rounded-xl"></div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
