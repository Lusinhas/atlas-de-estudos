import type { Course } from "~/features/study/course";
import { Icon } from "~/ui/elements";
import { Emblem } from "~/ui/emblem";

interface CourseIconProps {
  course: Pick<Course, "icon" | "category">;
  size?: number;
}

interface MeterProps {
  label: string;
  value: number;
  max: number;
}

export function CourseIcon({ course, size = 40 }: CourseIconProps) {
  return (
    <Emblem sources={[course.icon, course.category?.icon]} size={size} decorative />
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

export function Meter({ label, value, max }: MeterProps) {
  return (
    <progress className="st-meter" aria-label={label} max={max || 1} value={value} />
  );
}
