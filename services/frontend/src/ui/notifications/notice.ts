import { useCallback, useEffect, useState } from "react";

type Tone = "success" | "error" | "info";
export type Notice = { message: string; tone: Tone };
export type ToastProps = { message: string; tone?: Tone; dismiss?: () => void };

export function useNotice({ message, tone = "success", dismiss }: ToastProps) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const [closing, setClosing] = useState(false);
  const active = notice !== null;

  useEffect(() => {
    if (message) {
      setNotice({ message, tone });
      setClosing(false);
    }
  }, [message, tone]);

  useEffect(() => {
    if (!active) {
      return;
    }

    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setNotice(null);
        dismiss?.();
      }
    };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, [active, dismiss]);

  const close = useCallback(() => setClosing(true), []);

  const finish = useCallback(() => {
    setNotice(null);
    if (closing && message) {
      dismiss?.();
    }
  }, [closing, message, dismiss]);

  return {
    notice,
    leaving: closing || !message,
    close,
    finish,
  };
}
