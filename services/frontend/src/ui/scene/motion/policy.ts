export type Presence = {
  visible: boolean;
  still: boolean;
};

export const interval = 1000 / 30;

const slack = 4;
const longest = 100;

export function due(now: number, last: number) {
  return now - last >= interval - slack;
}

export function advance(time: number, now: number, last: number) {
  const elapsed = Math.min(Math.max(now - last, 0), longest);

  return time + elapsed / 1000;
}

export function wanted(presence: Presence, reduced: boolean, live: boolean) {
  return presence.visible && live && !(reduced && presence.still);
}
