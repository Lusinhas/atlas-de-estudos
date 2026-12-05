import { type ContentBlock, plainTextFromBlocks } from "@atlas/core";

export function exerciseKey(lesson: string, heading: string, prompt: ContentBlock[]) {
  const text = plainTextFromBlocks(prompt)
    .normalize("NFC")
    .replace(/\s+/gu, " ")
    .trim();
  const identity = JSON.stringify([lesson, heading, text]);
  let value = 0xcbf29ce484222325n;

  for (const byte of new TextEncoder().encode(identity)) {
    value = BigInt.asUintN(64, (value ^ BigInt(byte)) * 0x100000001b3n);
  }

  return `exercise-${value.toString(36)}`;
}
