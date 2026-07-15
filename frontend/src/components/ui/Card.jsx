import React from 'react';

export default function Card({ children, className = '', ...props }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden ${className}`} {...props}>
      {children}
    </div>
  );
}
