import React, { useEffect, useRef } from "react";

const FloatingCircles = () => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const dotsRef = useRef([]);
  const lastFrameTimeRef = useRef(0);
  const FPS = 30;
  const frameInterval = 1000 / FPS;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    const count = 150;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      generateDots();
    };

    // Generate random dots with orbit properties
    const generateDots = () => {
      dotsRef.current = [];
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const maxDistance = Math.max(canvas.width, canvas.height) * 0.55;

      for (let i = 0; i < count; i++) {
        const isSmall = Math.random() > 0.25;
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * maxDistance;
        const distanceRatio = distance / maxDistance; // 0 = center, 1 = edge

        dotsRef.current.push({
          baseX: Math.cos(angle) * distance,
          baseY: Math.sin(angle) * distance,
          radius: isSmall ? 1 : 2,
          opacity: Math.random() * 0.35 + 0.1,
          rotationSpeed: (Math.random() - 0.5) * 0.001,
          angleOffset: Math.random() * Math.PI * 2,
          distanceRatio: distanceRatio, // For color gradient
        });
      }
    };

    // Get color based on distance from center
    const getColor = (distanceRatio, opacity) => {
      // White at center, fading to soft purple at edges
      const r = Math.round(255 - distanceRatio * 100); // 255 → 155
      const g = Math.round(255 - distanceRatio * 150); // 255 → 105
      const b = 255; // stays white/blue
      return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    };

    // Animation loop with throttling
    const animate = (timestamp) => {
      if (timestamp - lastFrameTimeRef.current < frameInterval) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }
      lastFrameTimeRef.current = timestamp;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Draw dots with color gradient
      dotsRef.current.forEach((dot) => {
        dot.angleOffset += dot.rotationSpeed;

        const cos = Math.cos(dot.angleOffset);
        const sin = Math.sin(dot.angleOffset);
        const x = centerX + (dot.baseX * cos - dot.baseY * sin);
        const y = centerY + (dot.baseX * sin + dot.baseY * cos);

        ctx.beginPath();
        ctx.arc(x, y, dot.radius, 0, Math.PI * 2);
        ctx.fillStyle = getColor(dot.distanceRatio, dot.opacity);
        ctx.fill();
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    // Initial setup
    resizeCanvas();
    animationRef.current = requestAnimationFrame(animate);

    window.addEventListener("resize", resizeCanvas);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none">
      {/* Soft purple radial gradient background */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, transparent 0%, rgba(139, 92, 246, 0.03) 50%, rgba(139, 92, 246, 0.08) 100%)",
        }}
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ background: "transparent" }}
      />
    </div>
  );
};

export default FloatingCircles;
