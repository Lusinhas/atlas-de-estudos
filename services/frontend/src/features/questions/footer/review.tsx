import { useState } from "react";
import { Icon, usePress } from "~/ui/elements";

interface ReviewProps {
  marked: boolean;
  pending: boolean;
  toggle: (marked: boolean) => void;
}

export function Review({ marked, pending, toggle }: ReviewProps) {
  const control = usePress<HTMLLabelElement>(!pending);
  const [stamped, stamp] = useState(false);

  return (
    <label
      className="button pr-review pr-member"
      ref={control}
      data-motion={stamped || undefined}
      aria-disabled={pending || undefined}
    >
      <input
        type="checkbox"
        checked={marked}
        disabled={pending}
        onChange={(event) => {
          stamp(true);
          toggle(event.target.checked);
        }}
      />
      <Icon name={marked ? "check" : "bookmark"} size={16} />
      <span className="pr-review-label">Revisar depois</span>
    </label>
  );
}
