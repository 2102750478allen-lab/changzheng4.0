/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Swords, Shield, Heart, Map as MapIcon, Search, Info, AlertCircle, ArrowRight, BookOpen, Star, Flame } from "lucide-react";
import confetti from "canvas-confetti";
import { cn } from "./lib/utils";
import { nodes, randomEvents, type GameNode, type GameEvent, type EventChoice } from "./gameData";
import { ActionAnimation, type AnimationType } from "./components/ActionAnimation";
import { HologramMap } from "./components/HologramMap";
import { ArchiveModal } from "./components/ArchiveModal";
import { WeatherEffect } from "./components/WeatherEffect";

const INITIAL_STAMINA = 100;
const INITIAL_TROOPS = 86000;
const INITIAL_MORALE = 80;

type GameState = {
  currentId: string;
  troops: number;
  stamina: number;
  morale: number;
  scouted: Set<string>;
  visited: Set<string>;
  logs: { time: string; msg: string; type: "info" | "combat" | "danger" | "success" }[];
  isGameOver: false | "win" | "lose_troops" | "lose_stamina";
};

export default function App() {
  const [hasStarted, setHasStarted] = useState(false);

  const [game, setGame] = useState<GameState>({
    currentId: "l0",
    troops: INITIAL_TROOPS,
    stamina: INITIAL_STAMINA,
    morale: INITIAL_MORALE,
    scouted: new Set(["l0"]),
    visited: new Set(["l0"]),
    logs: [{ time: "1934", msg: "中央红军主力从瑞金等地出发，开始了长征。", type: "info" }],
    isGameOver: false,
  });

  const [selectedHoverId, setSelectedHoverId] = useState<string | null>(null);
  const [activeEvent, setActiveEvent] = useState<{ node: GameNode; event: GameEvent; type: "main" | "random" } | null>(null);
  const [activeAnimation, setActiveAnimation] = useState<{ type: AnimationType; text: string } | null>(null);
  const [showArchive, setShowArchive] = useState(false);

  const currentNode = nodes[game.currentId];

  const addLog = useCallback((msg: string, type: GameState["logs"][0]["type"] = "info") => {
    setGame((p) => ({
      ...p,
      logs: [{ time: new Date().toLocaleTimeString([], { hour12: false }), msg, type }, ...p.logs],
    }));
  }, []);

  const handleScout = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (game.stamina < 5) {
      addLog("体力不足，无法派出侦察兵！", "danger");
      return;
    }
    setGame((p) => {
      const nextScouted = new Set(p.scouted);
      nextScouted.add(id);
      return { ...p, stamina: p.stamina - 5, scouted: nextScouted };
    });
    addLog(`侦察情报 [${nodes[id].name}]: ${nodes[id].scoutInfo}`, "info");
  };

  const handleMarch = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const node = nodes[id];
    setActiveEvent({ node, event: node.event, type: "main" });
  };

  const applyEventEffects = (eventData: { node: GameNode; event: GameEvent; type: "main" | "random" }, choice?: EventChoice) => {
    const { node, event, type } = eventData;

    setGame((p) => {
      const eTroops = choice ? choice.troopsChange : (event.troopsChange ?? 0);
      const eStamina = choice ? choice.staminaChange : (event.staminaChange ?? 0);
      const eMorale = choice ? choice.moraleChange : (event.moraleChange ?? 0);

      const nextTroops = Math.max(0, p.troops + eTroops);
      const nextStamina = Math.max(0, p.stamina + eStamina);
      const nextMorale = Math.max(0, Math.min(100, p.morale + eMorale));
      const nextVisited = new Set(p.visited);
      const nextScouted = new Set(p.scouted);
      nextVisited.add(node.id);
      nextScouted.add(node.id);

      let gameOverState: GameState["isGameOver"] = false;
      if (nextStamina <= 0) gameOverState = "lose_stamina";
      if (nextTroops <= 0) gameOverState = "lose_troops";
      if (node.id === "l9" && nextStamina > 0 && nextTroops > 0) gameOverState = "win";

      if (gameOverState === "win") {
        confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 } });
      }

      return {
        ...p,
        currentId: type === "main" ? node.id : p.currentId,
        troops: nextTroops,
        stamina: nextStamina,
        morale: nextMorale,
        visited: nextVisited,
        scouted: nextScouted,
        isGameOver: p.isGameOver || gameOverState,
      };
    });

    const eTroops = choice ? choice.troopsChange : (event.troopsChange ?? 0);
    const eStamina = choice ? choice.staminaChange : (event.staminaChange ?? 0);
    const actionText = choice ? ` - 选择了「${choice.text}」` : "";
    addLog(`[${event.title}] ${event.description}${actionText}`, eTroops < 0 ? "combat" : eStamina < 0 ? "danger" : "success");

    if (type === "main" && node.id !== "l9") {
      if (Math.random() < 0.35) {
        const randomEvc = randomEvents[Math.floor(Math.random() * randomEvents.length)];
        setTimeout(() => {
          setActiveEvent({
            node,
            event: {
              title: "突发情况: " + randomEvc.name,
              description: randomEvc.desc,
              staminaChange: randomEvc.st,
              troopsChange: randomEvc.tr,
              moraleChange: randomEvc.mo,
            },
            type: "random",
          });
        }, 800);
      }
    }
  };

  const processEvent = (choice?: EventChoice) => {
    if (!activeEvent) return;

    const { event } = activeEvent;
    const eTroops = choice ? choice.troopsChange : (event.troopsChange ?? 0);
    const eStamina = choice ? choice.staminaChange : (event.staminaChange ?? 0);
    const eMorale = choice ? choice.moraleChange : (event.moraleChange ?? 0);

    let animType: AnimationType = "success";
    let animText = "前进中...";

    if ((eTroops ?? 0) < -2000) { animType = "combat"; animText = "激战中..."; }
    else if ((eStamina ?? 0) < -20) { animType = "march"; animText = "急行军..."; }
    else if ((eTroops ?? 0) < 0) { animType = "combat"; animText = "交火中..."; }
    else if ((eMorale ?? 0) > 15) { animType = "success"; animText = "士气大振..."; }
    else { animType = "march"; animText = "稳步推进..."; }

    const tempEvent = activeEvent;
    setActiveEvent(null);
    setActiveAnimation({ type: animType, text: animText });

    setTimeout(() => {
      setActiveAnimation(null);
      applyEventEffects(tempEvent, choice);
    }, 2500);
  };

  /* ── Shared decorative elements ─────────────────────── */

  const CornerOrnaments = ({ className }: { className?: string }) => (
    <>
      <div className={cn("absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-amber-700/40", className)} />
      <div className={cn("absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-amber-700/40", className)} />
      <div className={cn("absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-amber-700/40", className)} />
      <div className={cn("absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-amber-700/40", className)} />
    </>
  );

  const GoldDivider = () => (
    <div className="w-full h-px bg-gradient-to-r from-transparent via-amber-700/50 to-transparent" />
  );

  const StatBar = ({ value, max, color }: { value: number; max: number; color: string }) => (
    <div className="h-2 bg-black/40 rounded-full overflow-hidden border border-amber-800/20">
      <div
        className={cn("h-full transition-all duration-1000 shadow-[0_0_8px_rgba(200,40,40,0.4)]", color)}
        style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
      />
    </div>
  );

  /* ── Render ─────────────────────────────────────────── */

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg-base text-foreground flex">
      <WeatherEffect terrain={currentNode.terrain} />
      <HologramMap
        visited={game.visited}
        currentId={game.currentId}
        scouted={game.scouted}
        onHoverNode={setSelectedHoverId}
        isGameOver={!!game.isGameOver}
        hasStarted={hasStarted}
        onStart={() => setHasStarted(true)}
      />

      {/* ── Full-screen Action Animation ────────────────── */}
      <AnimatePresence>
        {activeAnimation && (
          <ActionAnimation type={activeAnimation.type} text={activeAnimation.text} />
        )}
      </AnimatePresence>

      {/* ════════════════════════════════════════════════════
          TOP BAR: HUD Stats + Archive Button + Log Panel
          ════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {hasStarted && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute inset-x-0 top-0 pointer-events-none p-5 z-50 flex justify-between items-start gap-6"
          >
            {/* ── Left Column: Stats + Archive ──────────── */}
            <div className="flex flex-col gap-4 pointer-events-auto shrink-0">

              {/* HUD: Carved war-tablet */}
              <div className="relative bg-gradient-to-b from-[#160c06] to-[#0c0604] border-2 border-amber-800/40 shadow-[0_0_40px_rgba(160,30,30,0.12),0_4px_20px_rgba(0,0,0,0.6)] px-6 py-4 overflow-hidden">
                {/* Subtle inner highlight */}
                <div className="absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-amber-600/30 to-transparent" />
                <div className="absolute inset-x-3 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-700/15 to-transparent" />
                <CornerOrnaments />

                {/* Tablet title */}
                <div className="text-center mb-4">
                  <span
                    className="text-[11px] tracking-[0.3em] uppercase text-amber-600/80"
                    style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
                  >
                    中央红军 · 战况总览
                  </span>
                  <GoldDivider />
                </div>

                <div className="flex gap-8">
                  {/* Troops */}
                  <div className="flex flex-col gap-2 w-36">
                    <div className="flex justify-between items-end">
                      <span className="flex items-center gap-1.5 text-xs tracking-widest text-amber-500/80" style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}>
                        <Swords className="w-3.5 h-3.5 text-red-400" /> 兵力
                      </span>
                      <span className="text-lg font-bold text-gold-light tabular-nums" style={{ fontFamily: "var(--font-mono)" }}>
                        {game.troops.toLocaleString()}
                      </span>
                    </div>
                    <StatBar value={game.troops} max={INITIAL_TROOPS} color="bg-gradient-to-r from-red-950 via-red-700 to-red-500" />
                  </div>

                  <div className="w-px bg-amber-800/20" />

                  {/* Stamina */}
                  <div className="flex flex-col gap-2 w-32">
                    <div className="flex justify-between items-end">
                      <span className="flex items-center gap-1.5 text-xs tracking-widest text-amber-500/80" style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}>
                        <Heart className="w-3.5 h-3.5 text-orange-400" /> 体力
                      </span>
                      <span className="text-lg font-bold text-gold-light tabular-nums" style={{ fontFamily: "var(--font-mono)" }}>
                        {game.stamina}
                      </span>
                    </div>
                    <StatBar value={game.stamina} max={INITIAL_STAMINA} color="bg-gradient-to-r from-orange-950 via-orange-600 to-orange-400" />
                  </div>

                  <div className="w-px bg-amber-800/20" />

                  {/* Morale */}
                  <div className="flex flex-col gap-2 w-32">
                    <div className="flex justify-between items-end">
                      <span className="flex items-center gap-1.5 text-xs tracking-widest text-amber-500/80" style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}>
                        <Shield className="w-3.5 h-3.5 text-amber-400" /> 士气
                      </span>
                      <span className="text-lg font-bold text-gold-light tabular-nums" style={{ fontFamily: "var(--font-mono)" }}>
                        {game.morale}
                      </span>
                    </div>
                    <StatBar value={game.morale} max={100} color="bg-gradient-to-r from-amber-950 via-amber-600 to-amber-400" />
                  </div>
                </div>
              </div>

              {/* Archive button */}
              <button
                onClick={() => setShowArchive(true)}
                className="relative bg-gradient-to-b from-[#8b1a1a] to-[#5c1010] hover:from-[#a02020] hover:to-[#6b1414] text-gold-light px-5 py-3 border-2 border-amber-700/50 font-bold text-sm tracking-[0.2em] flex items-center gap-2.5 transition-all active:scale-[0.98] shadow-[0_4px_15px_rgba(0,0,0,0.5)] group overflow-hidden"
                style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
              >
                {/* Shine on hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                <BookOpen className="w-4 h-4 relative z-10" />
                <span className="relative z-10">革命档案卷宗</span>
                {/* Red glow on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity shadow-[inset_0_0_20px_rgba(255,40,40,0.15)] pointer-events-none" />
              </button>
            </div>

            {/* ── Right: Telegram Log ────────────────────── */}
            <div className="w-80 h-[420px] pointer-events-auto flex flex-col max-w-[28vw]">
              <div className="relative bg-gradient-to-b from-[#f5ecd8] to-[#e8dcc0] border-4 border-amber-800/60 shadow-[6px_6px_0_rgba(0,0,0,0.4),0_0_30px_rgba(0,0,0,0.3)] flex flex-col h-full overflow-hidden">

                {/* Aged paper texture */}
                <div className="absolute inset-0 opacity-[0.07] mix-blend-multiply pointer-events-none"
                  style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/aged-paper.png')" }}
                />

                {/* Red TOP SECRET stamp in background */}
                <div className="absolute -top-6 -right-8 text-[120px] font-black text-red-900/5 pointer-events-none select-none rotate-12" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                  密
                </div>

                {/* Header */}
                <div className="relative z-10 bg-gradient-to-r from-[#8b1a1a] via-[#6b1010] to-[#8b1a1a] text-gold-pale px-4 py-2.5 border-b-2 border-amber-900/40 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-400" />
                    <span className="font-bold text-sm tracking-[0.2em]" style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}>
                      绝密电报
                    </span>
                  </div>
                  <span className="text-[10px] opacity-70 tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>
                    中共中央机要科
                  </span>
                </div>

                {/* Log entries */}
                <div className="flex-1 overflow-y-auto p-3 flex flex-col-reverse gap-3 custom-scroll relative z-10">
                  <AnimatePresence initial={false}>
                    {game.logs.map((log, i) => (
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        key={game.logs.length - i}
                        className={cn(
                          "relative text-sm p-3 border-l-[3px] shadow-sm",
                          "bg-gradient-to-r from-[#faf5ea] to-[#f5ecd8]",
                          log.type === "combat"
                            ? "border-red-700 text-red-950"
                            : log.type === "danger"
                              ? "border-orange-700 text-orange-950"
                              : log.type === "success"
                                ? "border-emerald-700 text-emerald-950"
                                : "border-stone-600 text-stone-900"
                        )}
                      >
                        <div className="text-[10px] opacity-50 mb-1 border-b border-black/10 pb-1 font-bold tracking-wider" style={{ fontFamily: "var(--font-mono)" }}>
                          【电报时间】{log.time}
                        </div>
                        <div className="leading-relaxed tracking-wide font-medium text-[13px]">
                          {log.msg}
                        </div>
                        {/* Small red classification stamp */}
                        <div className="absolute -bottom-0.5 -right-0.5 text-[8px] text-red-800/15 font-black rotate-[-5deg] select-none pointer-events-none">
                          {log.type === "combat" ? "战报" : log.type === "danger" ? "急电" : log.type === "success" ? "捷报" : "通报"}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Bottom decorative edge */}
                <div className="relative z-10 h-1 bg-gradient-to-r from-amber-800/30 via-red-900/40 to-amber-800/30" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ════════════════════════════════════════════════════
          BOTTOM-LEFT: Context Action Panel
          ════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {hasStarted && selectedHoverId && !activeEvent && !game.isGameOver && (
          <motion.div
            initial={{ opacity: 0, x: -40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -20, scale: 0.95 }}
            className="absolute bottom-8 left-8 pointer-events-auto w-[380px] z-50"
          >
            <div className="relative bg-gradient-to-b from-[#160c06] to-[#0c0604] border-2 border-amber-800/40 shadow-[0_0_50px_rgba(160,30,30,0.15),0_8px_30px_rgba(0,0,0,0.5)] p-6 overflow-hidden">
              <div className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-red-700/40 to-transparent" />
              <CornerOrnaments />

              {/* Title */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3
                    className="text-lg font-bold text-gold-light tracking-wider"
                    style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
                  >
                    战略意图：奔袭{nodes[selectedHoverId].name}
                  </h3>
                  <p className="text-xs text-amber-600/60 mt-0.5 tracking-wide">
                    选择对该地区采取的行动
                  </p>
                </div>
                <button
                  onClick={() => setSelectedHoverId(null)}
                  className="text-amber-700/50 hover:text-red-400 transition-colors p-1 text-lg leading-none"
                >
                  ✕
                </button>
              </div>

              <GoldDivider />

              <div className="mt-4 space-y-4">
                {/* Scout info or warning */}
                {game.scouted.has(selectedHoverId) ? (
                  <div className="bg-[#0a0604] border border-amber-800/30 p-3 text-xs text-amber-500/80 leading-relaxed">
                    <div className="font-bold flex items-center gap-1.5 mb-1.5 text-amber-400" style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}>
                      <Info className="w-3.5 h-3.5" /> 侦察情报
                    </div>
                    {nodes[selectedHoverId].scoutInfo}
                    {nodes[selectedHoverId].event.choices ? (
                      <div className="mt-2 text-[10px] text-amber-600/60">此地情况复杂，需抵达后进行战略决策。</div>
                    ) : (
                      <div className="mt-2 flex gap-4 text-[10px] uppercase tracking-wider" style={{ fontFamily: "var(--font-mono)" }}>
                        <span className={(nodes[selectedHoverId].event.troopsChange ?? 0) < 0 ? "text-red-400" : "text-emerald-400"}>
                          兵力预期: {nodes[selectedHoverId].event.troopsChange}
                        </span>
                        <span className={(nodes[selectedHoverId].event.staminaChange ?? 0) < 0 ? "text-red-400" : "text-emerald-400"}>
                          体力消耗: {nodes[selectedHoverId].event.staminaChange}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-[#0a0604] border border-red-900/30 p-3 text-xs text-red-400/70 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    前方情况不明，盲目进军可能遭遇巨大危险。
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex gap-3">
                  {!game.scouted.has(selectedHoverId) && (
                    <button
                      onClick={(e) => handleScout(selectedHoverId, e)}
                      className="flex-1 bg-[#0a0604] hover:bg-[#140c06] border border-amber-800/50 hover:border-amber-700/60 text-amber-400/80 py-2.5 flex items-center justify-center gap-2 transition-all text-sm tracking-wider"
                      style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
                    >
                      <Search className="w-3.5 h-3.5" /> 勘察 (-5)
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      handleMarch(selectedHoverId, e);
                      setSelectedHoverId(null);
                    }}
                    className="flex-[2] relative bg-gradient-to-b from-[#b71c1c] to-[#7f0000] hover:from-[#c62828] hover:to-[#8b0000] text-gold-light font-bold py-2.5 flex items-center justify-center gap-2 transition-all shadow-[0_4px_15px_rgba(180,20,20,0.4)] active:scale-[0.98] border border-red-900/50 text-sm tracking-wider overflow-hidden group"
                    style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/8 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                    <span className="relative z-10">进军</span>
                    <ArrowRight className="w-3.5 h-3.5 relative z-10" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ════════════════════════════════════════════════════
          CENTER: Event Modal (Military Field Orders)
          ════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {activeEvent && !game.isGameOver && (
          <div className="absolute inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 pointer-events-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative bg-gradient-to-b from-[#f5ecd8] to-[#e8dcc0] border-4 border-amber-800/60 shadow-[0_20px_60px_rgba(0,0,0,0.6)] w-full max-w-xl overflow-hidden"
            >
              {/* Aged paper texture */}
              <div className="absolute inset-0 opacity-[0.06] mix-blend-multiply pointer-events-none"
                style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/aged-paper.png')" }}
              />

              {/* Red top banner */}
              <div className="relative z-10 bg-gradient-to-r from-[#8b0000] via-[#b71c1c] to-[#8b0000] px-8 py-5 text-center">
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />
                <h2
                  className="text-2xl font-black text-gold-light tracking-[0.15em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
                  style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
                >
                  {activeEvent.event.title}
                </h2>
                {/* Small star ornaments */}
                <Star className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400/40" />
                <Star className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400/40" />
              </div>

              <div className="relative z-10 p-8">
                {/* Event description */}
                <p className="text-ink leading-relaxed text-[15px] mb-8 text-center font-medium">
                  {activeEvent.event.description}
                </p>

                {activeEvent.event.choices ? (
                  /* ── Choice buttons ──────────────────── */
                  <div className="flex flex-col gap-3">
                    {activeEvent.event.choices.map((choice, idx) => (
                      <button
                        key={idx}
                        onClick={() => processEvent(choice)}
                        className="relative text-left bg-[#faf5ea] hover:bg-[#fdf9f2] border-2 border-amber-800/30 hover:border-red-900/40 p-4 transition-all group overflow-hidden"
                      >
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-900/30 group-hover:bg-red-700 transition-colors" />
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                        <h3
                          className="relative z-10 font-bold text-ink text-lg flex items-center gap-2 mb-1.5"
                          style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
                        >
                          {choice.text}
                        </h3>
                        <p className="relative z-10 text-ink-light text-sm mb-3 leading-relaxed">
                          {choice.description}
                        </p>
                        <div className="relative z-10 flex gap-4 text-xs tracking-wider" style={{ fontFamily: "var(--font-mono)" }}>
                          <span className={cn("font-bold", choice.troopsChange < 0 ? "text-red-700" : "text-emerald-700")}>
                            兵力 {choice.troopsChange > 0 ? "+" : ""}{choice.troopsChange}
                          </span>
                          <span className={cn("font-bold", choice.staminaChange < 0 ? "text-red-700" : "text-emerald-700")}>
                            体力 {choice.staminaChange > 0 ? "+" : ""}{choice.staminaChange}
                          </span>
                          <span className={cn("font-bold", choice.moraleChange < 0 ? "text-red-700" : "text-amber-700")}>
                            士气 {choice.moraleChange > 0 ? "+" : ""}{choice.moraleChange}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  /* ── Stat grid + continue ────────────── */
                  <>
                    <div className="grid grid-cols-3 gap-4 mb-8">
                      {[
                        { label: "损耗兵力", value: activeEvent.event.troopsChange ?? 0, color: "red" },
                        { label: "消耗体力", value: activeEvent.event.staminaChange ?? 0, color: "red" },
                        { label: "士气影响", value: activeEvent.event.moraleChange ?? 0, color: "amber" },
                      ].map((stat, i) => (
                        <div key={i} className="bg-[#faf5ea] border-2 border-amber-800/20 text-center py-3 px-2">
                          <div className="text-[10px] text-ink-light/60 tracking-widest uppercase mb-1">{stat.label}</div>
                          <div
                            className={cn(
                              "text-xl font-black tracking-tight",
                              stat.value < 0
                                ? "text-red-700"
                                : stat.value > 0
                                  ? stat.color === "amber" ? "text-amber-700" : "text-emerald-700"
                                  : "text-ink-light/40"
                            )}
                            style={{ fontFamily: "var(--font-mono)" }}
                          >
                            {stat.value !== 0 ? ((stat.value > 0 ? "+" : "") + stat.value) : "--"}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-center pt-6 border-t-2 border-amber-800/20">
                      <button
                        onClick={() => processEvent()}
                        className="relative bg-gradient-to-b from-[#8b1a1a] to-[#5c1010] hover:from-[#a02020] hover:to-[#6b1414] text-gold-light font-bold px-10 py-3 tracking-[0.2em] transition-all active:scale-[0.98] border-2 border-amber-700/40 shadow-[0_4px_15px_rgba(0,0,0,0.3)] group overflow-hidden"
                        style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                        <span className="relative z-10">继续前进</span>
                      </button>
                    </div>
                  </>
                )}

                {/* Red circular seal stamp in corner */}
                <div className="absolute -bottom-3 -right-3 w-20 h-20 rounded-full border-2 border-red-800/30 flex items-center justify-center rotate-12 opacity-50 pointer-events-none select-none">
                  <span className="text-[10px] font-black text-red-800/40 tracking-[0.3em] text-center leading-tight" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                    中央<br/>军委
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ════════════════════════════════════════════════════
          CENTER: Game Over Screen
          ════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {game.isGameOver && (
          <div className="absolute inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 pointer-events-auto overflow-y-auto">
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="relative bg-gradient-to-b from-[#120a04] to-[#080402] border-2 border-amber-800/30 shadow-[0_0_80px_rgba(160,30,30,0.2)] max-w-3xl w-full my-8 overflow-hidden"
            >
              <CornerOrnaments className="border-amber-600/30" />

              {/* Hero banner */}
              <div className={cn(
                "relative h-56 flex items-center justify-center overflow-hidden",
                game.isGameOver === "win"
                  ? "bg-gradient-to-b from-[#6b1010] via-[#8b1a1a] to-[#4a0808]"
                  : "bg-gradient-to-b from-[#1a0e0a] to-[#0c0604]"
              )}>
                {/* Background pattern */}
                {game.isGameOver === "win" && (
                  <>
                    <div className="absolute inset-0 opacity-20"
                      style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/stardust.png')" }}
                    />
                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
                    {/* Radiant glow */}
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(200,30,40,0.2)_0%,transparent_70%)]" />
                  </>
                )}

                <h2 className={cn(
                  "relative z-10 text-5xl font-black tracking-[0.3em] drop-shadow-lg",
                  game.isGameOver === "win"
                    ? "text-amber-300"
                    : "text-red-500/80"
                )} style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}>
                  {game.isGameOver === "win" ? "伟大的胜利" : "长征失败"}
                </h2>
              </div>

              <div className="p-10 flex flex-col items-center">
                {game.isGameOver === "win" ? (
                  <>
                    <p className="text-amber-500/60 mb-10 text-xl font-medium leading-relaxed max-w-xl text-center italic">
                      "长征是历史纪录上的第一次，长征是宣言书，长征是宣传队，长征是播种机。"
                    </p>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 w-full max-w-xl mb-10">
                      {[
                        { label: "初始兵力", value: "86,000", color: "text-gold-light/60" },
                        { label: "会师兵力", value: game.troops.toLocaleString(), color: "text-amber-300", highlight: true },
                        { label: "最终士气", value: `${game.morale}%`, color: "text-amber-400" },
                      ].map((s, i) => (
                        <div key={i} className={cn(
                          "bg-[#0a0604] border border-amber-800/20 py-5 px-3 text-center",
                          s.highlight && "border-amber-600/30 shadow-[0_0_25px_rgba(200,160,60,0.1)]"
                        )}>
                          <div className="text-[10px] text-amber-700/60 tracking-[0.2em] uppercase mb-2">{s.label}</div>
                          <div className={cn("text-2xl font-black", s.color)} style={{ fontFamily: "var(--font-mono)" }}>
                            {s.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    <p className="text-amber-500/40 text-sm leading-loose max-w-xl text-center mb-8">
                      纵使历经湘江的血战、雪山的极寒与草地的泥沼，中央红军依然坚定地走到了陕北。
                      您的战略决策成功保留了革命的火种，这段可歌可泣的二万五千里长征，将永远铭刻在人类文明的史册中！
                    </p>
                  </>
                ) : (
                  <>
                    {/* Lose icon */}
                    <div className="mb-8 opacity-30">
                      <Flame className="w-20 h-20 text-red-600" />
                    </div>
                    <p className="text-amber-600/40 mb-8 text-lg leading-relaxed text-center max-w-lg">
                      {game.isGameOver === "lose_stamina"
                        ? "由于连续的急行军与恶劣环境，部队丧失了行动能力，倒在了这片苍茫的大地上..."
                        : "在敌军优势兵力的持续围剿下，我军损失殆尽。长征之路中道崩殂..."}
                    </p>
                  </>
                )}

                {/* Restart button */}
                <button
                  onClick={() => window.location.reload()}
                  className={cn(
                    "relative font-bold py-4 px-14 tracking-[0.2em] transition-all text-lg border-2 overflow-hidden group",
                    game.isGameOver === "win"
                      ? "bg-gradient-to-b from-[#8b1a1a] to-[#5c1010] hover:from-[#a02020] hover:to-[#6b1414] text-amber-300 border-amber-600/40 shadow-[0_4px_25px_rgba(180,20,20,0.3)]"
                      : "bg-[#0a0604] hover:bg-[#140a06] text-amber-600/50 border-amber-800/20"
                  )}
                  style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <span className="relative z-10">
                    {game.isGameOver === "win" ? "结束征程 · 开始新局" : "重新开始，改变历史"}
                  </span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ════════════════════════════════════════════════════
          Archive Modal
          ════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {showArchive && <ArchiveModal onClose={() => setShowArchive(false)} />}
      </AnimatePresence>
    </div>
  );
}
