import type { Course } from "~/features/study/course";
import { Emblem } from "~/ui/emblem";

interface CourseIconProps {
  course: Pick<Course, "icon" | "category">;
  size?: number;
}

export function CourseIcon({ course, size = 40 }: CourseIconProps) {
  return (
    <Emblem sources={[course.icon, course.category?.icon]} size={size} decorative />
  );
}
