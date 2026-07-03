import { randomInt } from "crypto";

export const PAGE_SIZE = 100;

export function pickRandomIndex(total: number): number {
  const count = Math.floor(Number(total));
  if (!Number.isFinite(count) || count < 1) {
    throw new Error(`Invalid total for random selection: ${total}`);
  }
  return randomInt(1, count + 1);
}

export function indexToPageAndOffset(index: number, pageSize = PAGE_SIZE) {
  const page = Math.ceil(index / pageSize);
  const offset = (index - 1) % pageSize;
  return { page, offset };
}
