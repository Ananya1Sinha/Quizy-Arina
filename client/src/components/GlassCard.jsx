import React from 'react';

const GlassCard = ({ children, className = '', ...props }) => {
  return (
    <div 
      className={`glass-panel border border-white/5 rounded-2xl shadow-xl shadow-black/10 overflow-hidden ${className}`} 
      {...props}
    >
      {children}
    </div>
  );
};

export default GlassCard;
