export async function credentials(username: string, password: string) {
  const name = username.trim();

  if (!name || name.length > 160 || [...name].some((char) => char.charCodeAt(0) < 32)) {
    throw new Error("O usuário deve ter entre 1 e 160 caracteres imprimíveis.");
  }

  if (password.length < 12 || password.length > 512) {
    throw new Error("A senha deve ter entre 12 e 512 caracteres.");
  }

  const hash = await Bun.password.hash(password, {
    algorithm: "argon2id",
    memoryCost: 19456,
    timeCost: 2,
  });

  return { name, hash };
}
