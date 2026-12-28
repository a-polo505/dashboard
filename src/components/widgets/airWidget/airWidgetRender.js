import { getLivingSky } from "./livingSky.js";
import { createSkyArtwork } from "./skyArtwork.js";

let nextSkyId = 0;

export class AirWidgetRenderer {
  render() {
    const id = `dashboard-air-${++nextSkyId}`;
    this.sky = document.createElement("div");
    this.sky.className = "air-sky";
    this.sky.lang = "en";
    this.sky.innerHTML = `
      ${createSkyArtwork(id)}
      <span class="air-sky__title"></span>
      <span class="air-sky__note"></span>
    `;
    this.light = this.sky.querySelector(".air-sky__light");
    this.blur = this.sky.querySelector("feGaussianBlur");
    this.title = this.sky.querySelector(".air-sky__title");
    this.note = this.sky.querySelector(".air-sky__note");
    return this.sky;
  }

  update(date) {
    this.renderScene(getLivingSky(date));
  }

  renderScene(scene) {
    for (const [key, color] of Object.entries(scene.palette)) {
      this.sky.style.setProperty(`--air-${key}`, color);
    }
    const { x, angle, blur, opacity } = scene.light;
    this.sky.dataset.period = scene.period;
    this.light.setAttribute("transform", `translate(${x} 0) skewX(${angle})`);
    this.light.setAttribute("opacity", opacity);
    this.blur.setAttribute("stdDeviation", blur);
    if (this.title.textContent !== scene.title)
      this.title.textContent = scene.title;
    if (this.note.textContent !== scene.note)
      this.note.textContent = scene.note;
  }
}
