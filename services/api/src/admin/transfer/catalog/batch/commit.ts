import { type Environment, Failure } from "../../../../runtime";
import { mediaConflict, type ObjectUpload, publishObjects } from "../../../objects";

const rpcLimit =
  /^(?:D1_ERROR: )?Serialized RPC arguments or return values are limited to 32MiB, but the size of this value was: \d+ bytes\./u;

export async function commit(
  env: Environment,
  uploads: ObjectUpload[],
  writes: D1PreparedStatement[],
) {
  try {
    await publishObjects(env, uploads, writes);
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
