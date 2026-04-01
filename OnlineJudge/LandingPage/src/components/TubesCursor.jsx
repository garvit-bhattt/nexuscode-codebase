import React, { useEffect, useRef } from "react";

/**
 * TubesCursorApp interface for type-like documentation
 * tubes: {
 *   setColors: (colors: string[]) => void;
 *   setLightsColors: (colors: string[]) => void;
 * };
 * dispose?: () => void;
 */

const randomColors = (count) => {
  return new Array(count).fill(0).map(
    () =>
      "#" +
      Math.floor(Math.random() * 16777215)
        .toString(16)
        .padStart(6, "0")
  );
};

export default function TubesCursor() {
  const canvasRef = useRef(null);
  const appRef = useRef(null);

  useEffect(() => {
    const initTimer = setTimeout(() => {
      // Use dynamic import for the CDN module
      import(
        "https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js"
      )
        .then((module) => {
          const TubesCursorLib = module.default;
          if (canvasRef.current) {
            const app = TubesCursorLib(canvasRef.current, {
              tubes: {
                colors: ["#ff6b35", "#f7931e", "#ff4500"], // NexusCode orange flame theme
                lights: {
                  intensity: 200,
                  colors: ["#ff6b35", "#feca57", "#ff4500", "#ff7f50"],
                },
              },
            });
            appRef.current = app;
          }
        })
        .catch((err) =>
          console.error("Failed to load TubesCursor module:", err)
        );
    }, 100);

    return () => {
      clearTimeout(initTimer);
      if (appRef.current && typeof appRef.current.dispose === "function") {
        appRef.current.dispose();
      }
    };
  }, []);

  const handleClick = () => {
    if (appRef.current) {
      const newTubeColors = randomColors(3);
      const newLightColors = randomColors(4);
      if (appRef.current.tubes && appRef.current.tubes.setColors) {
        appRef.current.tubes.setColors(newTubeColors);
      }
      if (appRef.current.tubes && appRef.current.tubes.setLightsColors) {
        appRef.current.tubes.setLightsColors(newLightColors);
      }
    }
  };

  return (
    <div
      onClick={handleClick}
      className="fixed inset-0 z-0 h-full w-full bg-black overflow-hidden cursor-pointer"
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        style={{ pointerEvents: "none" }}
      />
    </div>
  );
}
