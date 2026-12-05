import { useEffect, useState } from "react";

export function useClock(running: boolean) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (!running) {
      return;
    }

    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 250);

    return () => window.clearInterval(timer);
  }, [running]);

  return now;
}

export function clock(seconds: number) {
  const minutes = Math.floor(seconds / 60);

  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}
