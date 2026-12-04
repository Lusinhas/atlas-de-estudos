import { Failure } from "../../../../runtime";
import { mediaConflict } from "../../../objects";

const rpcLimit =
  /^(?:D1_ERROR: )?Serialized RPC arguments or return values are limited to 32MiB, but the size of this value was: \d+ bytes\./u;

export async function commit(db: D1Database, writes: D1PreparedStatement[]) {
  try {
    await db.batch(writes);
  } catch (error) {
    if (error instanceof Error && rpcLimit.test(error.message)) {
      throw new Failure(
        413,
        "PACKAGE_LIMIT",
        "O lote de gravação excede o limite do D1. Divida o acervo em volumes e importe-os em ordem.",
      );
    }

    mediaConflict(error);
  }
}
