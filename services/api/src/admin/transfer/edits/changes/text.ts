const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { ignoreBOM: true });

export function textChange(previous: string, next: string) {
  const old = encoder.encode(previous);
  const fresh = encoder.encode(next);
  const limit = Math.min(old.length, fresh.length);
  let head = 0;
  let tail = 0;

  while (head < limit && fresh[head] === old[head]) {
    head++;
  }

  while (head && continuation(fresh[head])) {
    head--;
  }

  while (tail < limit - head && fresh.at(-tail - 1) === old.at(-tail - 1)) {
    tail++;
  }

  while (tail && continuation(fresh[fresh.length - tail])) {
    tail--;
  }

  return [head, decoder.decode(fresh.subarray(head, fresh.length - tail)), tail];
}

function continuation(byte?: number) {
  return byte !== undefined && (byte & 192) === 128;
}
