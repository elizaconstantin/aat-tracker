import { useEffect, useState } from "react";

export function useTimer(startedAt: Date | null) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!startedAt) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [startedAt]);

  if (!startedAt || now === null) return "0 min : 00 sec";
  const sec = Math.max(0, Math.floor((now - startedAt.getTime()) / 1000));
  return `${Math.floor(sec / 60)} min : ${String(sec % 60).padStart(2, "0")} sec`;
}