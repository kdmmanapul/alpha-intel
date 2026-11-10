"use client";

import { useEffect, useState } from "react";

function formatRemaining(milliseconds: number) {
  if (milliseconds <= 0) return "Ended";
  const totalMinutes = Math.floor(milliseconds / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h remaining`;
  if (hours > 0) return `${hours}h ${minutes}m remaining`;
  return `${Math.max(1, minutes)}m remaining`;
}

export default function GiveawayCountdown({ target, prefix = "" }: { target: string; prefix?: string }) {
  const [remaining, setRemaining] = useState(() => new Date(target).getTime() - Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(new Date(target).getTime() - Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, [target]);
  return <span>{prefix}{formatRemaining(remaining)}</span>;
}
