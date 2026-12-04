import { join } from "node:path";
import { Worker } from "node:worker_threads";
import { book, type Work } from "./book";

export type { Work } from "./book";

export function run(work: Work, parallel: boolean): ReturnType<typeof book> {
  if (!parallel) {
    return book(work);
  }

  return new Promise((resolve, reject) => {
    const worker = new Worker(join(import.meta.dir, "worker.ts"), { workerData: work });
    worker.once("message", ({ result, error }) => {
      if (error) {
        reject(new Error(error));
      } else {
        resolve(result);
      }
    });
    worker.once("error", reject);
    worker.once("exit", (code) => {
      reject(
        new Error(`O processo de extração terminou sem resultado (código ${code}).`),
      );
    });
  });
}
