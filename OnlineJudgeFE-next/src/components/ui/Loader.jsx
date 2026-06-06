import React from 'react';
import { motion } from 'framer-motion';

export default function Loader({
  title = "Loading",
  subtitle = null
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-5 select-none">
      <div className="flex items-end gap-1.5 h-6">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="block w-2 h-2 rounded-full bg-zinc-400"
            initial={{ y: 0 }}
            animate={{ y: -8 }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut",
              delay: i * 0.15
            }}
          />
        ))}
      </div>
      <div className="space-y-1 text-center">
        <h4 className="text-xs uppercase font-mono font-bold tracking-wider text-zinc-400">{title}</h4>
        {subtitle && <p className="text-[10px] text-zinc-500">{subtitle}</p>}
      </div>
    </div>
  );
}
