import React from 'react';
import { motion } from 'framer-motion';

export default function Card({
  children,
  onClick,
  hoverEffect = true,
  className = '',
  ...props
}) {
  const baseStyle = "bg-[#0B0B0D]/95 border border-zinc-800/80 backdrop-blur-md rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between shadow-lg shadow-black/10";
  
  if (onClick && hoverEffect) {
    return (
      <motion.div
        whileHover={{ y: -4, scale: 1.01 }}
        transition={{ type: "spring", stiffness: 350, damping: 25 }}
        onClick={onClick}
        className={`${baseStyle} cursor-pointer hover:border-zinc-700 ${className}`}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={`${baseStyle} ${className}`} {...props}>
      {children}
    </div>
  );
}

Card.Header = function CardHeader({ children, className = '' }) {
  return (
    <div className={`flex justify-between items-start pb-2 border-b border-zinc-900/60 ${className}`}>
      {children}
    </div>
  );
};

Card.Body = function CardBody({ children, className = '' }) {
  return (
    <div className={`flex-1 py-3 ${className}`}>
      {children}
    </div>
  );
};

Card.Footer = function CardFooter({ children, className = '' }) {
  return (
    <div className={`pt-3 border-t border-zinc-900/40 ${className}`}>
      {children}
    </div>
  );
};
