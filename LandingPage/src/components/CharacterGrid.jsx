import React, { useEffect, useRef, useMemo } from "react";

const CharacterGrid = () => {
  const canvasRef = useRef(null);
  const gridRef = useRef([]);
  const lastFrameTimeRef = useRef(0);
  const FPS = 60; // Limit to 15 FPS for performance
  const frameInterval = 1000 / FPS;

  const chars = useMemo(
    () => [
      "=",
      "+",
      "-",
      "/",
      "_",
      "|",
      "[",
      "]",
      "(",
      ")",
      "{",
      "}",
      ";",
      ":",
      ".",
      ",",
    ],
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { alpha: false });
    let animationFrameId;

    const fontSize = 4;
    let columns;
    let rows;

    const setup = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      columns = Math.ceil(canvas.width / fontSize);
      rows = Math.ceil(canvas.height / (fontSize * 1.5));

      gridRef.current = [];
      for (let i = 0; i < columns; i++) {
        gridRef.current[i] = [];
        for (let j = 0; j < rows; j++) {
          gridRef.current[i][j] = {
            char: chars[Math.floor(Math.random() * chars.length)],
            opacity: Math.random() * 0.15 + 0.05,
            targetOpacity: Math.random() * 0.15 + 0.05,
          };
        }
      }
    };

    const draw = (timestamp) => {
      // Throttle frame rate
      if (timestamp - lastFrameTimeRef.current < frameInterval) {
        animationFrameId = requestAnimationFrame(draw);
        return;
      }
      lastFrameTimeRef.current = timestamp;

      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px monospace`;
      ctx.textAlign = "center";

      const grid = gridRef.current;

      for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[i].length; j++) {
          const cell = grid[i][j];

          // Reduce random updates for performance
          if (Math.random() < 0.9) {
            cell.char = chars[Math.floor(Math.random() * chars.length)];
            cell.targetOpacity = Math.random() * 0.2 + 0.05;
          }

          // Smooth opacity transition
          cell.opacity += (cell.targetOpacity - cell.opacity) * 0.02;
          if (Math.abs(cell.opacity - cell.targetOpacity) < 0.01) {
            cell.targetOpacity = Math.random() * 0.15 + 0.05;
          }

          ctx.fillStyle = `rgba(255, 255, 255, ${cell.opacity.toFixed(2)})`;
          ctx.fillText(
            cell.char,
            i * fontSize + fontSize / 2,
            j * fontSize * 1.5 + fontSize
          );
        }
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    setup();
    animationFrameId = requestAnimationFrame(draw);

    const handleResize = () => {
      setup();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [chars, frameInterval]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 block h-full w-full bg-black"
      style={{ willChange: "auto" }}
    />
  );
};

export default React.memo(CharacterGrid);
