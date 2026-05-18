import { motion } from "motion/react";
import { Swords, Footprints, AlertTriangle, Sparkles, Flame } from "lucide-react";
import { cn } from "../lib/utils";
import { useEffect, useState } from "react";

export type AnimationType = "combat" | "march" | "danger" | "success";

interface ActionAnimationProps {
  type: AnimationType;
  text: string;
}

export function ActionAnimation({ type, text }: ActionAnimationProps) {
  const [particles, setParticles] = useState<number[]>([]);

  useEffect(() => {
    setParticles(Array.from({ length: 30 }).map((_, i) => i));
  }, []);

  const config = {
    combat: {
      bg: "bg-[#0a0202]/90",
      border: "border-red-700",
      text: "text-red-400",
      glow: "shadow-[0_0_80px_rgba(200,30,30,0.3),0_0_150px_rgba(180,20,20,0.15)]",
      ring: "border-red-600/30",
      particle: "bg-red-600/50 w-3 h-3 rounded-sm rotate-45",
      icon: <Swords className="w-28 h-28 mb-6 drop-shadow-[0_0_20px_rgba(255,50,50,0.5)]" />,
    },
    march: {
      bg: "bg-[#020a10]/90",
      border: "border-amber-700/60",
      text: "text-amber-300",
      glow: "shadow-[0_0_80px_rgba(200,160,40,0.2),0_0_150px_rgba(180,140,30,0.1)]",
      ring: "border-amber-700/20",
      particle: "bg-amber-400/40 w-1 h-20",
      icon: <Footprints className="w-28 h-28 mb-6 drop-shadow-[0_0_20px_rgba(250,200,100,0.4)]" />,
    },
    danger: {
      bg: "bg-[#0a0402]/90",
      border: "border-orange-700",
      text: "text-orange-400",
      glow: "shadow-[0_0_80px_rgba(220,100,20,0.3),0_0_150px_rgba(200,80,10,0.15)]",
      ring: "border-orange-600/30",
      particle: "bg-orange-500/50 w-6 h-6 rotate-45",
      icon: <AlertTriangle className="w-28 h-28 mb-6 drop-shadow-[0_0_20px_rgba(255,150,50,0.5)]" />,
    },
    success: {
      bg: "bg-[#020a04]/90",
      border: "border-emerald-700",
      text: "text-emerald-300",
      glow: "shadow-[0_0_80px_rgba(20,180,80,0.2),0_0_150px_rgba(10,150,60,0.1)]",
      ring: "border-emerald-600/20",
      particle: "bg-emerald-400/50 w-5 h-5 rotate-45",
      icon: <Sparkles className="w-28 h-28 mb-6 drop-shadow-[0_0_20px_rgba(100,250,150,0.4)]" />,
    },
  };

  const c = config[type];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={cn("fixed inset-0 z-[100] flex flex-col items-center justify-center pointer-events-none overflow-hidden", c.bg)}
    >
      {particles.map((i) => (
        <motion.div
          key={i}
          initial={{
            opacity: 0,
            scale: 0,
            x: (Math.random() - 0.5) * window.innerWidth,
            y: (Math.random() - 0.5) * window.innerHeight,
          }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0, Math.random() * 2 + 1, 0],
            x: (Math.random() - 0.5) * window.innerWidth * 1.5,
            y: (Math.random() - 0.5) * window.innerHeight * 1.5,
          }}
          transition={{
            duration: Math.random() * 2 + 0.5,
            repeat: Infinity,
            ease: "easeOut",
          }}
          className={cn("absolute rounded-full", c.particle)}
        />
      ))}

      <motion.div
        initial={{ scale: 0.7, y: 40 }}
        animate={{
          scale: 1,
          y: 0,
          rotate: type === "combat" ? [-1.5, 1.5, -1.5, 1.5, 0] : 0,
        }}
        transition={{
          type: "spring",
          bounce: 0.4,
          rotate: { repeat: Infinity, duration: 0.15 },
        }}
        className={cn(
          "relative flex flex-col items-center justify-center p-16 rounded-full border-[6px]",
          c.border,
          c.glow
        )}
      >
        <motion.div
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
        >
          {c.icon}
        </motion.div>

        <h2
          className="text-4xl sm:text-5xl font-black tracking-[0.3em] drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]"
          style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
        >
          {text}
        </h2>

        {type === "combat" && (
          <motion.div
            className={cn("absolute -inset-8 border-8 rounded-full", c.ring)}
            animate={{ scale: [1, 1.6], opacity: [1, 0] }}
            transition={{ repeat: Infinity, duration: 0.7 }}
          />
        )}
      </motion.div>

      {type === "combat" && (
        <motion.div
          className="absolute inset-0 border-[20px] border-red-700/20"
          animate={{ opacity: [0, 1, 0] }}
          transition={{ repeat: Infinity, duration: 0.08 }}
        />
      )}

      {(type === "combat" || type === "danger") && (
        <motion.div
          className="absolute bottom-20"
          animate={{ opacity: [0.3, 0.7, 0.3], scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          <Flame className={cn("w-12 h-12", type === "combat" ? "text-red-500/60" : "text-orange-500/50")} />
        </motion.div>
      )}
    </motion.div>
  );
}
