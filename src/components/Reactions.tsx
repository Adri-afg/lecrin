"use client";

import { useRef, useState, useEffect } from "react";
import type { UserId, ReactionEmoji } from "@/types";

const EMOJIS_DEFAULT: { emoji: ReactionEmoji; label: string }[] = [
  { emoji: "⛓️", label: "Menottes" },
  { emoji: "🔥", label: "Feu" },
  { emoji: "💜", label: "Cœur" },
  { emoji: "💬", label: "Discuter" },
];

/** Pour la Boîte à Fantasmes : Prêt, Excité, Adore, Discuter */
export const EMOJIS_WISHLIST: { emoji: ReactionEmoji; label: string }[] = [
  { emoji: "⛓️", label: "Prêt" },
  { emoji: "🔥", label: "Excité" },
  { emoji: "💜", label: "Adore" },
  { emoji: "💬", label: "Discuter" },
];

interface ReactionsProps {
  reactions: { userId: UserId; emoji: ReactionEmoji }[];
  currentUserId: UserId | null;
  onToggle: (emoji: ReactionEmoji) => void;
  variant?: "default" | "wishlist";
  authorNames?: Record<UserId, string>;
}

function getCounts(reactions: { userId: UserId; emoji: ReactionEmoji }[]): Record<ReactionEmoji, number> {
  const counts = { "⛓️": 0, "🔥": 0, "💜": 0, "💬": 0 } as Record<ReactionEmoji, number>;
  reactions.forEach((r) => {
    counts[r.emoji] = (counts[r.emoji] ?? 0) + 1;
  });
  return counts;
}

export function Reactions({
  reactions,
  currentUserId,
  onToggle,
  variant = "default",
  authorNames,
}: ReactionsProps) {
  const emojis = variant === "wishlist" ? EMOJIS_WISHLIST : EMOJIS_DEFAULT;
  const prevCountsRef = useRef<Record<ReactionEmoji, number>>({ "⛓️": 0, "🔥": 0, "💜": 0, "💬": 0 });
  const [pulseEmoji, setPulseEmoji] = useState<ReactionEmoji | null>(null);

  const counts = getCounts(reactions);
  const isFirstRun = useRef(true);
  useEffect(() => {
    if (isFirstRun.current) {
      prevCountsRef.current = counts;
      isFirstRun.current = false;
      return;
    }
    (["⛓️", "🔥", "💜", "💬"] as ReactionEmoji[]).forEach((emoji) => {
      if (counts[emoji] > (prevCountsRef.current[emoji] ?? 0)) {
        setPulseEmoji(emoji);
      }
    });
    prevCountsRef.current = counts;
  }, [counts["⛓️"], counts["🔥"], counts["💜"], counts["💬"]]);

  useEffect(() => {
    if (!pulseEmoji) return;
    const t = setTimeout(() => setPulseEmoji(null), 1500);
    return () => clearTimeout(t);
  }, [pulseEmoji]);

  const formatReactionLine = (emoji: ReactionEmoji) => {
    const who = reactions.filter((r) => r.emoji === emoji);
    if (who.length === 0) return null;
    const names = authorNames
      ? who.map((r) => authorNames[r.userId]).join(", ")
      : who.map((r) => r.userId).join(", ");
    return `${names} a réagi avec ${emoji}`;
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {emojis.map(({ emoji, label }) => {
        const count = reactions.filter((r) => r.emoji === emoji).length;
        const hasReacted =
          currentUserId &&
          reactions.some((r) => r.userId === currentUserId && r.emoji === emoji);
        const line = variant === "wishlist" && authorNames ? formatReactionLine(emoji) : null;
        const isPulsing = pulseEmoji === emoji;
        return (
          <div key={emoji} className="flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => onToggle(emoji)}
              title={label}
              className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-sm transition-all duration-200 ${
                hasReacted
                  ? "border-ecrin-gold-400 bg-ecrin-gold-400/20 text-ecrin-gold-400 shadow-[0_0_12px_rgba(212,175,55,0.25)]"
                  : "border-ecrin-purple-700 text-ecrin-purple-500 hover:border-ecrin-gold-400/50 hover:text-ecrin-gold-400/80"
              } ${isPulsing ? "animate-reaction-pulse shadow-[0_0_16px_rgba(212,175,55,0.5)]" : ""}`}
            >
              <span>{emoji}</span>
              {count > 0 && <span className="text-xs">{count}</span>}
            </button>
            {line && (
              <span className="text-xs text-ecrin-purple-500">{line}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
