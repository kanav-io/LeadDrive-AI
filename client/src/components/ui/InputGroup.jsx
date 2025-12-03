import React from 'react';

const InputGroup = ({ label, type = "text", placeholder, defaultValue, multiline = false }) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-400 mb-1.5">{label}</label>
    {multiline ? (
      <textarea 
        className="w-full bg-gray-950 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all min-h-[100px]"
        placeholder={placeholder}
        defaultValue={defaultValue}
      />
    ) : (
      <input 
        type={type} 
        className="w-full bg-gray-950 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
        placeholder={placeholder}
        defaultValue={defaultValue}
      />
    )}
  </div>
);

export default InputGroup;