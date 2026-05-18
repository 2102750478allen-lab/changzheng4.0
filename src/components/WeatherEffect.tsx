import { motion } from "motion/react";
import { useEffect, useState } from "react";

interface WeatherEffectProps {
  terrain: 'city' | 'mountain' | 'river' | 'grassland' | 'snow';
}

export function WeatherEffect({ terrain }: WeatherEffectProps) {
  const [elements, setElements] = useState<number[]>([]);

  useEffect(() => {
    switch (terrain) {
      case 'snow':
        setElements(Array.from({ length: 60 }, (_, i) => i));
        break;
      case 'river':
        setElements(Array.from({ length: 50 }, (_, i) => i));
        break;
      case 'mountain':
      case 'grassland':
        setElements(Array.from({ length: 15 }, (_, i) => i));
        break;
      default:
        setElements([]);
    }
  }, [terrain]);

  if (elements.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-40">
      {terrain === 'snow' && elements.map((i) => (
        <motion.div
          key={i}
          initial={{
            opacity: 0,
            y: -30,
            x: Math.random() * window.innerWidth,
          }}
          animate={{
            opacity: [0, 0.7, 0],
            y: window.innerHeight + 30,
            x: `calc(${Math.random() * window.innerWidth}px + ${(Math.random() - 0.5) * 300}px)`,
          }}
          transition={{
            duration: Math.random() * 4 + 3,
            repeat: Infinity,
            ease: "linear",
            delay: Math.random() * 6,
          }}
          className="absolute w-2 h-2 bg-white/90 rounded-full blur-[1px] shadow-[0_0_6px_rgba(255,255,255,0.5)]"
        />
      ))}

      {terrain === 'river' && elements.map((i) => (
        <motion.div
          key={i}
          initial={{
            opacity: 0,
            y: -40,
            x: Math.random() * window.innerWidth,
          }}
          animate={{
            opacity: [0, 0.5, 0],
            y: window.innerHeight + 20,
            x: `calc(${Math.random() * window.innerWidth}px - 80px)`,
          }}
          transition={{
            duration: Math.random() * 0.4 + 0.4,
            repeat: Infinity,
            ease: "linear",
            delay: Math.random() * 2,
          }}
          className="absolute w-0.5 h-10 bg-blue-300/60 rounded-full rotate-12"
        />
      ))}

      {(terrain === 'mountain' || terrain === 'grassland') && (
        <>
          {elements.map((i) => (
            <motion.div
              key={i}
              initial={{
                opacity: 0,
                x: -window.innerWidth * 0.5,
                y: Math.random() * window.innerHeight,
                scale: Math.random() * 2.5 + 1,
              }}
              animate={{
                opacity: [0, 0.12, 0],
                x: window.innerWidth * 1.5,
              }}
              transition={{
                duration: Math.random() * 25 + 25,
                repeat: Infinity,
                ease: "linear",
                delay: Math.random() * 15,
              }}
              className="absolute w-[1000px] h-[500px] bg-stone-400/30 blur-[120px] rounded-[50%]"
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-[30vh] bg-gradient-to-t from-stone-900/20 to-transparent pointer-events-none" />
        </>
      )}

      {terrain === 'city' && (
        <div className="absolute inset-0 bg-gradient-to-t from-amber-900/5 via-transparent to-transparent pointer-events-none" />
      )}
    </div>
  );
}
