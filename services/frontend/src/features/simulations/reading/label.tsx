export function Label({ full, short }: { full: string; short: string }) {
  return (
    <>
      <span className="sim-label-full" aria-hidden="true">
        {full}
      </span>
      <span className="sim-label-short" aria-hidden="true">
        {short}
      </span>
    </>
  );
}
