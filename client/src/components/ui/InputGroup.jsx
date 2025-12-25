import React from 'react';

const InputGroup = ({ 
  label, 
  type = "text", 
  placeholder, 
  value, 
  onChange, 
  multiline = false, 
  error, 
  ...props 
}) => (
  <div className="mb-4">
    <div className="flex justify-between items-center mb-1.5">
      <label className="block text-sm font-medium text-gray-400">{label}</label>
      {error && (
        <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider animate-in fade-in slide-in-from-right-1">
          {error}
        </span>
      )}
    </div>

    {multiline ? (
      <textarea 
        className={`w-full bg-[#050508] border rounded-xl py-3 px-4 text-white focus:outline-none transition-all min-h-[120px] 
          ${error ? 'border-red-500/50 focus:border-red-500 ring-1 ring-red-500/20' : 'border-white/10 focus:border-indigo-500'}`}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        {...props} 
      />
    ) : (
      <input 
        type={type} 
        className={`w-full bg-[#050508] border rounded-xl py-3 px-4 text-white focus:outline-none transition-all 
          ${error ? 'border-red-500/50 focus:border-red-500 ring-1 ring-red-500/20' : 'border-white/10 focus:border-indigo-500'}`}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        {...props} 
      />
    )}
  </div>
);

export default InputGroup;