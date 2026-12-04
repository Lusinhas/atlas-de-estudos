import { parentPort, workerData } from "node:worker_threads";
import { book, type Work } from "./book";

if (parentPort) {
  try {
    parentPort.postMessage({ result: await book(workerData as Work) });
  } catch (cause) {
    parentPort.postMessage({
      error: cause instanceof Error ? cause.message : String(cause),
    });
  }
}
