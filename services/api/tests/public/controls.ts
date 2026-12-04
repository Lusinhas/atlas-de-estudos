import { apiErrorDtoSchema } from "@atlas/core";
import { type Client, confirm } from "../fixtures";

export async function controls(client: Client) {
  for (let code = 0; code < 32; code++) {
    const encoded = encodeURIComponent(String.fromCharCode(code));
    const paths = [
      `aulas/a${encoded}b`,
      `busca?busca=a${encoded}b`,
      `questoes?assuntos=a${encoded}b`,
    ];

    for (const path of paths) {
      const { error } = await client.read(
        apiErrorDtoSchema,
        path,
        "GET",
        undefined,
        400,
      );

      confirm(error.code === "INVALID_INPUT", `Controle ASCII ${code}`);
    }
  }

  for (const separator of ["%2F", "%5C"]) {
    await client.json(`aulas/a${separator}b`, "GET", undefined, 400);
  }

  await client.json("aulas/a%20b", "GET", undefined, 404);
  await client.json("busca?busca=a%20b");
  await client.json("questoes?assuntos=a%20b");
}
