import { invalid, isRow } from "../../../../runtime";

export interface Window {
  start: number;
  end: number;
}

export function knownFields(value: unknown, parsed: unknown): boolean {
  if (Array.isArray(value) && Array.isArray(parsed)) {
    return value.every((child, index) => knownFields(child, parsed[index]));
  }

  if (isRow(value) && isRow(parsed)) {
    return Object.keys(value).every(
      (key) => Object.hasOwn(parsed, key) && knownFields(value[key], parsed[key]),
    );
  }

  return true;
}

export function window(value: unknown): Window | undefined {
  if (value === undefined) {
    return;
  }

  if (
    !isRow(value) ||
    Object.keys(value).length !== 2 ||
    typeof value.start !== "number" ||
    typeof value.end !== "number" ||
    !Number.isSafeInteger(value.start) ||
    !Number.isSafeInteger(value.end) ||
    value.start < 0 ||
    value.end <= value.start
  ) {
    invalid("Limites da introdução inválidos.");
  }

  return { start: value.start, end: value.end };
}
