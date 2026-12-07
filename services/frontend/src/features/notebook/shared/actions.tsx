import { useCallback, useEffect, useState } from "react";

type Feedback = { message: string; tone: "success" | "info" | "error" };
const empty: Feedback = { message: "", tone: "success" };
export type HandleError = (error: Error) => boolean;

export function useTask() {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(empty);
  const dismiss = useCallback(() => setFeedback(empty), []);
  const run = async (
    operation: () => Promise<void> | Promise<{ info: string } | undefined>,
    success = "",
    handleError?: HandleError,
  ) => {
    setBusy(true);
    dismiss();

    try {
      const result = await operation();
      setFeedback(
        result
          ? { message: result.info, tone: "info" }
          : { message: success, tone: "success" },
      );
    } catch (cause) {
      const error = cause instanceof Error ? cause : new Error("Tente novamente.");
      if (!handleError?.(error)) {
        setFeedback({ message: error.message, tone: "error" });
      }
    } finally {
      setBusy(false);
    }
  };

  return { busy, notice: { ...feedback, dismiss }, run };
}

export function useLoad<T>(reader: () => Promise<T>, initial: T) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      setValue(await reader());
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao abrir o caderno.");
    }
  }, [reader]);
  useEffect(() => {
    void refresh();
    window.addEventListener("atlas-notebook", refresh);

    return () => window.removeEventListener("atlas-notebook", refresh);
  }, [refresh]);

  return { value, refresh, error };
}

type Tone = "danger" | "success" | "info";

export function Notice({ text, tone = "danger" }: { text: string; tone?: Tone }) {
  return text ? (
    <p role="status" className={`notice nb-notice ${tone}`}>
      {text}
    </p>
  ) : null;
}

export function Pending({ label }: { label: string }) {
  return (
    <div className="nb-rows nb-pending" aria-busy="true">
      <p className="visually-hidden" role="status">
        {label}
      </p>
      {[0, 1, 2].map((row) => (
        <div className="nb-pending-row" key={row}>
          <span className="skeleton" />
          <span className="skeleton" />
        </div>
      ))}
    </div>
  );
}

export function href(value: unknown) {
  return typeof value === "string" &&
    /^\/(?![\\/])/.test(value) &&
    !/[\t\n\r]/.test(value)
    ? value
    : undefined;
}
