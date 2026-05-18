import { motion } from "motion/react";
import { useState } from "react";
import { Camera, ScrollText, X } from "lucide-react";
import { cn } from "../lib/utils";
import { randomEvents } from "../gameData";

const archivePhotos = [
  { img: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/ZunyiMeeting.jpg/1280px-ZunyiMeeting.jpg", title: "遵义会议旧址", desc: "在极端危急的历史关头，党中央召开了遵义会议，挽救了党，挽救了红军。" },
  { img: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Luding_bridge.jpg/1280px-Luding_bridge.jpg", title: "横跨大渡河天险", desc: "大渡河、泸定桥等天险，战士们冒着枪林弹雨夺取咽喉要地。" },
  { img: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/%E8%B4%A1%E5%98%8E.jpg/1280px-%E8%B4%A1%E5%98%8E.jpg", title: "连绵雪山", desc: "气温极昼极寒的终年积雪之地，单衣草鞋的战士们互相搀扶翻越。" },
  { img: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/%E4%B9%9D%E6%9B%B2%E9%BB%84%E6%B2%B3%E7%AC%AC%E4%B8%80%E6%B9%BE1.JPG/1280px-%E4%B9%9D%E6%9B%B2%E9%BB%84%E6%B2%B3%E7%AC%AC%E4%B8%80%E6%B9%BE1.JPG", title: "茫茫草地", desc: "泥沼连绵不绝的死亡陷阱，饥寒交迫的红军靠草根充饥。" },
  { img: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Baota_Mountain_4.jpg/1280px-Baota_Mountain_4.jpg", title: "陕北延安宝塔山", desc: "红军胜利抵达的根据地，预示着中国革命的新起点。" },
];

interface ArchiveModalProps {
  onClose: () => void;
}

export function ArchiveModal({ onClose }: ArchiveModalProps) {
  const [tab, setTab] = useState<"photos" | "events">("photos");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/85 pointer-events-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-gradient-to-b from-[#f3ead8] to-[#e4d5b7] w-full max-w-5xl h-[82vh] shadow-[0_20px_60px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden border-8 border-amber-800/50"
      >
        <div className="absolute inset-0 opacity-[0.08] mix-blend-multiply pointer-events-none"
          style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/aged-paper.png')" }}
        />

        <div className="relative z-10 flex bg-gradient-to-r from-[#8b1a1a] via-[#6b1010] to-[#8b1a1a] text-gold-pale border-b-2 border-amber-900/30">
          <button
            onClick={() => setTab("photos")}
            className={cn(
              "flex-1 py-4 font-bold text-base flex items-center justify-center gap-2.5 transition-all tracking-wider",
              tab === "photos"
                ? "bg-[#5c1010]/60 shadow-[inset_0_2px_8px_rgba(0,0,0,0.3)]"
                : "hover:bg-[#6b1414]/40"
            )}
            style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
          >
            <Camera className="w-4 h-4" /> 老照片档案
          </button>
          <button
            onClick={() => setTab("events")}
            className={cn(
              "flex-1 py-4 font-bold text-base flex items-center justify-center gap-2.5 transition-all tracking-wider",
              tab === "events"
                ? "bg-[#5c1010]/60 shadow-[inset_0_2px_8px_rgba(0,0,0,0.3)]"
                : "hover:bg-[#6b1414]/40"
            )}
            style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
          >
            <ScrollText className="w-4 h-4" /> 突发事件卷宗
          </button>
          <button
            onClick={onClose}
            className="px-6 hover:bg-red-900/60 transition-colors flex items-center justify-center group"
          >
            <X className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 relative z-10 custom-scroll">
          {tab === "photos" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {archivePhotos.map((item, idx) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={idx}
                  className="bg-gradient-to-b from-[#faf5ea] to-[#f0e6d0] p-5 pb-10 shadow-[0_6px_20px_rgba(0,0,0,0.2)] border-2 border-amber-800/20 transform rotate-[0.5deg] hover:rotate-0 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.3)]"
                >
                  <div className="aspect-video w-full overflow-hidden mb-5 bg-stone-900 relative group shadow-inner">
                    <img
                      src={item.img}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      style={{ filter: "grayscale(100%) sepia(30%) contrast(1.2) brightness(0.85)" }}
                    />
                    <div className="absolute inset-0 border-2 border-white/10 z-20 pointer-events-none" />
                  </div>
                  <h3
                    className="font-bold text-xl text-ink mb-2 text-center tracking-wider"
                    style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
                  >
                    {item.title}
                  </h3>
                  <p className="text-ink-light/70 text-sm text-center leading-relaxed px-4">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {randomEvents.map((event, idx) => (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.04 }}
                  key={idx}
                  className="relative bg-gradient-to-b from-[#faf5ea] to-[#f0e6d0] border-2 border-amber-800/20 p-5 shadow-[0_4px_12px_rgba(0,0,0,0.15)] overflow-hidden"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-800/30" />
                  <div className="absolute top-1 right-2 text-5xl font-black text-amber-800/5 pointer-events-none select-none"
                    style={{ fontFamily: "var(--font-mono)" }}>
                    {String(idx + 1).padStart(2, "0")}
                  </div>

                  <h3
                    className="font-black text-lg text-ink mb-3 tracking-wider pl-2"
                    style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
                  >
                    [卷宗] {event.name}
                  </h3>
                  <p className="text-ink-light/70 text-sm mb-5 leading-relaxed font-medium pl-2">
                    {event.desc}
                  </p>

                  <div className="mt-auto pl-2 border-t-2 border-amber-800/10 pt-3">
                    <div className="text-[10px] text-amber-800/50 font-bold mb-2 tracking-widest uppercase">档案记录影响</div>
                    <div className="flex gap-3 text-xs font-bold" style={{ fontFamily: "var(--font-mono)" }}>
                      <span className={event.tr < 0 ? "text-red-800" : event.tr > 0 ? "text-emerald-800" : "text-ink-light/40"}>
                        兵力 {event.tr > 0 ? "+" : ""}{event.tr}
                      </span>
                      <span className={event.st < 0 ? "text-red-800" : event.st > 0 ? "text-emerald-800" : "text-ink-light/40"}>
                        体力 {event.st > 0 ? "+" : ""}{event.st}
                      </span>
                      <span className={event.mo < 0 ? "text-red-800" : event.mo > 0 ? "text-amber-800" : "text-ink-light/40"}>
                        士气 {event.mo > 0 ? "+" : ""}{event.mo}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <div className="relative z-10 h-1 bg-gradient-to-r from-transparent via-red-800/40 to-transparent" />
      </motion.div>
    </motion.div>
  );
}
