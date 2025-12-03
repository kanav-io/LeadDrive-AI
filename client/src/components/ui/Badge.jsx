import React from 'react';

const Badge = ({ status }) => {
  const styles = {
    active: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    idle: "bg-gray-500/10 text-gray-400 border-gray-500/20",
    calling: "bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse",
    new: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    contacted: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  };
  
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status.toLowerCase()] || styles.idle}`}>
      {status}
    </span>
  );
};

export default Badge;
