import type { RecordRow } from "../database";

export function reconcile(local: RecordRow | undefined, remote: RecordRow): RecordRow {
  if (!local) {
    return remote;
  }

  if (!local.dirty) {
    const order =
      local.version - remote.version ||
      binaryOrder(local.updatedAt, remote.updatedAt) ||
      binaryOrder(local.deviceId, remote.deviceId);

    return order <= 0 ? remote : local;
  }

  if (compare(local, remote) <= 0) {
    return remote;
  }

  if (local.version <= remote.version) {
    return { ...local, version: remote.version + 1 };
  }

  return local;
}

export function compare(left: RecordRow, right: RecordRow): number {
  const time = Date.parse(left.updatedAt) - Date.parse(right.updatedAt);

  if (time || left.version !== right.version) {
    return time || left.version - right.version;
  }

  return binaryOrder(left.deviceId, right.deviceId);
}

function binaryOrder(left: string, right: string) {
  if (left === right) {
    return 0;
  }

  const encoder = new TextEncoder();
  const a = new DataView(encoder.encode(left).buffer);
  const b = new DataView(encoder.encode(right).buffer);
  const length = Math.min(a.byteLength, b.byteLength);

  for (let index = 0; index < length; index++) {
    const difference = a.getUint8(index) - b.getUint8(index);

    if (difference) {
      return difference;
    }
  }

  return a.byteLength - b.byteLength;
}
