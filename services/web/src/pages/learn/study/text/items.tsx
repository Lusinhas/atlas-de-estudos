import { Inline } from "@/ui/material";
import { useDisplays } from "@/ui/material/slices";

import { lines } from "./entries";

export function Items({ text }: { text: string[] }) {
  return lines(text).map(({ key, value }) => <Item key={key} value={value} />);
}

function Item({ value }: { value: string }) {
  const parts = useDisplays(value, (text) => <Inline text={text} />);

  return <li>{parts ?? <Inline text={value} />}</li>;
}
