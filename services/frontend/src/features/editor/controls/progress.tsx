import type { CSSProperties } from "react";

interface ProgressProps {
  value: number;
  total: number;
  label: string;
  summary: string;
}

export function Progress({ value, total, label, summary }: ProgressProps) {
  const share = total ? Math.round((value / total) * 100) : 0;
  const fill = { "--value": `${share}%` } as CSSProperties;

  return (
    <div className="editor-progress arrive" role="status">
      <span key={value}>{summary}</span>
      <div
        className="progress"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={value}
      >
        <span style={fill} />
      </div>
    </div>
  );
}
