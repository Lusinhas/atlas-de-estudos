import {
  ACESFilmicToneMapping,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from "three";
import { resolution } from "./display";
import { type StudyKind, sculpture } from "./model";

export class Turntable {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-2.3, 2.3, 2.3, -2.3, 0.1, 25);
  private readonly model;
  private frame = 0;
  private last = 0;
  private time = 0;

  constructor(canvas: HTMLCanvasElement, kind: StudyKind) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false });
    this.renderer.setSize(resolution, resolution, false);
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    this.camera.position.set(3.3, 3, 5.8);
    this.camera.lookAt(0, 0, 0);

    this.model = sculpture(kind);
    this.model.rotation.y = 0.12;
    this.scene.add(this.model, ...lighting());
    this.draw();
  }

  setPlaying(playing: boolean) {
    if (!playing) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    } else if (!this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.spin);
    }
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.model.traverse((object) => {
      if (object instanceof InstancedMesh) {
        object.dispose();
        object.geometry.dispose();

        for (const material of [object.material].flat()) {
          material.dispose();
        }
      }
    });
    this.renderer.dispose();
  }

  private spin = (now: number) => {
    const elapsed = now - this.last;
    if (elapsed >= 42) {
      this.time += Math.min(elapsed, 100) / 1000;
      this.last = now;
      this.model.rotation.y = 0.12 + this.time * 0.52;
      this.model.position.y = Math.sin(this.time * 1.2) * 0.09;
      this.draw();
    }

    this.frame = requestAnimationFrame(this.spin);
  };

  private draw() {
    this.renderer.render(this.scene, this.camera);
  }
}

function lighting() {
  const key = new DirectionalLight(0xfff4e2, 3.3);
  const rim = new DirectionalLight(0xa0caff, 3.1);
  const fill = new HemisphereLight(0xd4e6ff, 0x354578, 2.2);
  key.position.set(3, 5, 4);
  rim.position.set(-4, 2, -3);

  return [fill, key, rim];
}
