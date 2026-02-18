import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "../lib/utils";

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

const BenefitCard = ({
  icon: Icon,
  title,
  description,
  className,
  index = 0,
}) => {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  // Random values for each card's idle animation
  const idleDuration = 4 + index * 0.5;
  const idleDelay = index * 0.3;

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const rotateYValue = ((e.clientX - centerX) / rect.width) * 20;
    const rotateXValue = ((e.clientY - centerY) / rect.height) * -20;

    setRotateX(rotateXValue);
    setRotateY(rotateYValue);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <motion.div
      ref={cardRef}
      variants={cardVariants}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: "1000px",
        transformStyle: "preserve-3d",
      }}
      className="relative"
    >
      <motion.div
        animate={
          isHovered
            ? {
                rotateX: rotateX,
                rotateY: rotateY,
              }
            : {
                // Idle floating animation when not hovered
                rotateX: [0, 5, 0, -5, 0],
                rotateY: [0, -8, 0, 8, 0],
                y: [0, -8, 0, -4, 0],
              }
        }
        transition={
          isHovered
            ? {
                type: "spring",
                stiffness: 300,
                damping: 20,
              }
            : {
                duration: idleDuration,
                repeat: Infinity,
                repeatType: "loop",
                ease: "easeInOut",
                delay: idleDelay,
              }
        }
        style={{
          transformStyle: "preserve-3d",
        }}
        className={cn(
          "group relative overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] p-8 backdrop-blur-xl transition-colors duration-300 hover:border-nexus-orange/30 hover:bg-white/[0.05]",
          className
        )}
      >
        {/* Subtle Glow Effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-nexus-orange/0 via-nexus-orange/5 to-nexus-orange/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />

        {/* Light reflection effect */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{
            background: `radial-gradient(circle at ${50 + rotateY * 2}% ${
              50 - rotateX * 2
            }%, rgba(255,107,53,0.1) 0%, transparent 50%)`,
          }}
        />

        <div
          className="relative z-10"
          style={{ transform: "translateZ(20px)" }}
        >
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-nexus-orange/5 border border-nexus-orange/10 shadow-[0_0_20px_rgba(255,107,53,0.1)] group-hover:shadow-[0_0_30px_rgba(255,107,53,0.2)] transition-shadow duration-300">
            <Icon className="h-7 w-7 text-nexus-orange transition-transform duration-300 group-hover:scale-110" />
          </div>

          <h3 className="mb-3 text-2xl font-bold text-white tracking-tight group-hover:text-nexus-orange transition-colors duration-300">
            {title}
          </h3>

          <p className="text-zinc-500 leading-relaxed text-base group-hover:text-zinc-400 transition-colors duration-300">
            {description}
          </p>
        </div>

        {/* Decorative Corner */}
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity">
          <div className="w-1 h-1 bg-nexus-orange rounded-full" />
        </div>
      </motion.div>
    </motion.div>
  );
};

export default BenefitCard;
