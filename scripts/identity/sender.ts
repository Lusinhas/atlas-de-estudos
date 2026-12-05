const mailbox = /^[a-z0-9.!#$%&'*+/=?^`{|}~-]+$/i;
const label = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

export function sender(value = Bun.env.STUDENT_EMAIL_FROM) {
  const address = value?.trim();
  if (!address) {
    return {};
  }

  const [local, domain, ...extra] = address.split("@");
  if (
    address.length > 254 ||
    extra.length ||
    !domain?.includes(".") ||
    !domain.split(".").every((part) => label.test(part)) ||
    local.length > 64 ||
    !mailbox.test(local) ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..")
  ) {
    throw new Error("STUDENT_EMAIL_FROM precisa ser um endereço de e-mail válido.");
  }

  const normalized = address.toLowerCase();
  return {
    address: normalized,
    binding: { name: "STUDENT_EMAIL", allowed_sender_addresses: [normalized] },
  };
}
