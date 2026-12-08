export function Tip({ text }: { text: string }) {
  return (
    <span className="st-tip" aria-hidden="true">
      {text}
    </span>
  );
}
