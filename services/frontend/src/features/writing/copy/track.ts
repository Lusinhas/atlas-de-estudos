import { useEffect, useRef, useState } from "react";
import {
  type DraftCopy,
  draftCopies,
  draftCopy,
  followRecords,
} from "~/features/sync/local";
import { signedIn } from "~/ui/session";

export type Slot = "copy" | "notice";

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

export function useCopySlot(id: string, requested: string | null, warned: boolean) {
  const loaded = useRequestedCopy(id, requested);
  const [held, hold] = useState(loaded);
  const [shown, setShown] = useState<Slot>();
  const [swaps, setSwaps] = useState(0);
  const [last, setLast] = useState<Slot>();
  const waiting = !!requested && loaded === undefined;
  const next = requested && !waiting ? "copy" : warned ? "notice" : undefined;

  if (requested && loaded !== undefined && loaded !== held) {
    hold(loaded);
  }

  if (!waiting && next !== shown) {
    setShown(next);
    setSwaps(shown && next ? swaps + 1 : swaps);
  }

  if (shown && shown !== last) {
    setLast(shown);
  }

  return { shown, content: shown ?? last, held, swaps };
}

function useRequestedCopy(id: string, requested: string | null) {
  const [copy, setCopy] = useState<DraftCopy | null>();

  useEffect(() => {
    setCopy(undefined);

    if (!requested || !signedIn()) {
      return;
    }

    return followRecords(
      () => draftCopy(id, requested, location.pathname).catch(() => null),
      setCopy,
    );
  }, [id, requested]);

  return copy;
}
