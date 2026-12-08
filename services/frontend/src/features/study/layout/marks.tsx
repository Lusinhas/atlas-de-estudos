import { type Course, duration } from "~/features/study/course";
import { Icon } from "~/ui/elements";
import { Emblem } from "~/ui/emblem";
import type { Variant } from "~/ui/scene";

interface CourseIconProps {
  course: Pick<Course, "icon" | "category">;
  size?: number;
  variant?: Variant;
}

interface MeterProps {
  label: string;
  value: number;
  max: number;
}

export function CourseIcon({ course, size = 40, variant }: CourseIconProps) {
  return (
    <Emblem
      sources={[course.icon, course.category?.icon]}
      size={size}
      variant={variant}
      decorative
    />
  );
}

export function Done({ label = "Concluída" }: { label?: string }) {
  return (
    <span className="st-done">
      <span className="st-done-mark" aria-hidden="true">
        <Icon name="correct" size={16} />
      </span>
      <span className="st-done-label">{label}</span>
    </span>
  );
}

export function Minutes({ value }: { value: number }) {
  return (
    <span className="st-time">
      <Icon name="clock" size={16} />
      <time dateTime={`PT${value}M`}>{duration(value)}</time>
    </span>
  );
}

export function Meter({ label, value, max }: MeterProps) {
  return (
    <progress className="st-meter" aria-label={label} max={max || 1} value={value} />
  );
}
