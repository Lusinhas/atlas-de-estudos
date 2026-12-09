import { useEffect, useRef, useState } from "react";
import { type DraftCopy, draftCopies, followRecords } from "~/features/sync/local";
import { signedIn } from "~/ui/session";

export function useNewCopy(id: string) {
  const known = useRef<Set<string>>(undefined);
  const [fresh, setFresh] = useState<DraftCopy>();

  useEffect(() => {
    if (!signedIn()) {
      return;
    }

    known.current = undefined;

    return followRecords(
      () => draftCopies(id, location.pathname).catch(() => null),
      (copies) => {
        if (copies) {
          setFresh((current) => compare(known, copies) ?? current);
        }
      },
    );
  }, [id]);

  return fresh;
}

function compare(known: { current?: Set<string> }, copies: DraftCopy[]) {
  const ids = new Set(copies.map((copy) => copy.id));
  const previous = known.current;

  known.current = ids;

  if (!previous) {
    return undefined;
  }

  return copies.find((copy) => !previous.has(copy.id));
}
