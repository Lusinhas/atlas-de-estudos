export async function forward(url: URL) {
  const source = await fetch(url, { redirect: "error" });

  return new Response(source.body, {
    status: source.status,
    headers: { "content-type": source.headers.get("content-type") ?? "" },
  });
}
