import { Mesh, type Model as Shape } from "~/ui/scene/geometry";
import { type Family, family, type Model } from "~/ui/scene/presets";

type Builder = (mesh: Mesh) => void;

const families: Record<Family, () => Promise<Record<string, Builder>>> = {
  desk: () => import("~/ui/scene/desk"),
  kit: () => import("~/ui/scene/kit"),
  world: () => import("~/ui/scene/world"),
};

const meshes = new Map<Model, Promise<Shape>>();

export function build(model: Model) {
  let mesh = meshes.get(model);

  if (!mesh) {
    mesh = assemble(model);
    meshes.set(model, mesh);
    mesh.catch(() => meshes.delete(model));
  }

  return mesh;
}

async function assemble(model: Model) {
  const builders = await families[family(model)]();
  const mesh = new Mesh();

  builders[model](mesh);

  return mesh.build();
}
