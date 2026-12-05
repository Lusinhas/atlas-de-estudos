import { databaseTest as test } from "../../../../tests/inputs/bun";

import { run } from "../harness";

test(
  "A Fuvest 2025 conserva o caderno e os números em uma restauração parcial",
  () => run("publishedPartitions"),
  30_000,
);
