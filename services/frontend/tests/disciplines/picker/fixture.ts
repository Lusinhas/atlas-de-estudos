export const asset = {
  id: "a1",
  key: "media/a1.png",
  alt: "Tubo de ensaio",
  url: "/api/assets/media/a1.png",
};
export const preset = { iconPreset: "flask", iconAssetId: null, iconAsset: null };
export const image = { iconPreset: null, iconAssetId: "a1", iconAsset: asset };

export function form(entries: Record<string, string>) {
  const data = new FormData();

  for (const [key, value] of Object.entries(entries)) {
    data.set(key, value);
  }

  return data;
}
