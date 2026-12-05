export function BusyLabel({
  busy,
  idle,
  working,
}: {
  busy: boolean;
  idle: string;
  working: string;
}) {
  return (
    <span className="busyLabel">
      <span aria-hidden={busy}>{idle}</span>
      <span aria-hidden={!busy}>{working}</span>
    </span>
  );
}
