import type { Row } from "../../content/schema";
import { digest } from "../../runtime";
import { priorBodies, type Reading } from "../catalog";

export function matches(current: Row, review: Reading) {
  const hash = digest(current);

  return (
    hash === digest(review.before) ||
    (!!review.original && hash === digest(review.original)) ||
    priorBodies(review.previous).some((snapshot) => hash === digest(snapshot))
  );
}

export function stamp(row: Row, review: Reading) {
  const metadata: Row = { ...(row.metadata as Row), transcription: review.evidence };

  if (review.sourceWording !== undefined && metadata.wording === review.sourceWording) {
    delete metadata.wording;
  }

  row.metadata = metadata;
}

export function clearProof(row: Row) {
  const metadata = row.metadata as Row | undefined;
  const previous = metadata?.transcription as Row | undefined;

  if (previous?.status === "verified") {
    const updated = { ...metadata };
    delete updated.transcription;
    row.metadata = updated;
  }
}
