import React from 'react';
import { ShieldAlert } from 'lucide-react';

export default function Input({
  type = 'text',
  placeholder,
  value,
  onChange,
  errorMsg,
  label,
  disabled = false,
  required = false,
  icon: Icon,
  className = '',
  name,
  id,
  rightElement,
  ...props
}) {
  return (
    <div className={`space-y-1.5 w-full text-left ${className}`}>
      {label && (
        <label 
          htmlFor={id || name} 
          className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block font-sans"
        >
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      <div className="relative flex items-center w-full">
        {Icon && (
          <div className="absolute left-4 text-zinc-500 pointer-events-none">
            <Icon size={14} />
          </div>
        )}
        
        <input
          type={type}
          id={id || name}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          className={`w-full bg-[#040405] border ${
            errorMsg 
              ? 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20' 
              : 'border-zinc-800 focus:border-[#F97316] focus:ring-[#F97316]/30'
          } rounded-xl ${Icon ? 'pl-11' : 'px-4'} ${rightElement ? 'pr-12' : 'pr-4'} py-3.5 text-xs text-white placeholder-zinc-600 outline-none focus:ring-1 transition-all font-mono disabled:opacity-50 disabled:cursor-not-allowed`}
          {...props}
        />
        
        {rightElement && (
          <div className="absolute right-4 flex items-center justify-center">
            {rightElement}
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="text-[10px] text-rose-500 flex items-center gap-1 mt-1 font-sans animate-fadeIn">
          <ShieldAlert size={12} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
