import React from 'react';
import { AlertCircle } from 'lucide-react';

const Input = ({ 
  label, 
  error, 
  required, 
  className = "", 
  ...props 
}) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-400">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      <div className="relative group">
        <input 
          className={`
            w-full bg-gray-900 rounded-lg px-4 py-2.5 text-white outline-none transition-all
            border ${error 
              ? 'border-red-500/50 focus:border-red-500 focus:ring-1 focus:ring-red-500/50' 
              : 'border-gray-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
            }
            disabled:opacity-50 disabled:cursor-not-allowed
            placeholder:text-gray-600
          `}
          {...props}
        />
        
        {/* Error Icon inside the input (optional visual flair) */}
        {error && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500 animate-in fade-in zoom-in">
            <AlertCircle className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* The Error Message */}
      {error && (
        <p className="text-xs text-red-400 flex items-center gap-1 animate-in slide-in-from-top-1">
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;