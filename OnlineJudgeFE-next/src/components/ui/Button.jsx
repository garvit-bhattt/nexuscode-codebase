import React from 'react';
import { motion } from 'framer-motion';

export default function Button({
  children,
  onClick,
  variant = 'primary', // primary | secondary | success | danger
  size = 'md',        // sm | md | lg
  loading = false,
  disabled = false,
  className = '',
  icon: Icon,
  ...props
}) {
  const baseStyle = "inline-flex items-center justify-center font-bold tracking-tight rounded-xl transition-all duration-255 border outline-none focus:ring-1 focus:ring-orange-500/50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none";
  
  const variants = {
    primary: "bg-gradient-to-tr from-[#EA580C] to-[#F97316] hover:shadow-lg hover:shadow-orange-500/10 text-white border-transparent hover:brightness-110",
    secondary: "bg-[#0E0E10] border-zinc-850 hover:border-zinc-700 text-zinc-300 hover:text-white",
    success: "bg-gradient-to-tr from-emerald-600 to-emerald-500 hover:shadow-lg hover:shadow-emerald-500/10 text-white border-transparent hover:brightness-110",
    danger: "bg-gradient-to-tr from-rose-600 to-rose-500 hover:shadow-lg hover:shadow-rose-500/10 text-white border-transparent hover:brightness-110"
  };

  const sizes = {
    sm: "text-[10px] px-3 py-1.5 gap-1.5 rounded-lg",
    md: "text-xs px-4 py-2 gap-2",
    lg: "text-sm px-6 py-2.5 gap-2.5 rounded-2xl"
  };

  return (
    <motion.button
      whileTap={(!disabled && !loading) ? { scale: 0.97 } : {}}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-3.5 w-3.5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : Icon ? (
        <Icon size={size === 'sm' ? 12 : size === 'md' ? 14 : 16} className="text-current" />
      ) : null}
      
      <span>{children}</span>
    </motion.button>
  );
}
