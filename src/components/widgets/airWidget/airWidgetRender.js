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
    this.moonMask = `url(#moon-${id})`;
    this.orb = this.sky.querySelector(".air-sky__orb");
    this.disc = this.sky.querySelector(".air-sky__disc");
    this.title = this.sky.querySelector(".air-sky__title");
    this.note = this.sky.querySelector(".air-sky__note");
    return this.sky;
  }

  update(date) {
    const scene = getLivingSky(date);
    const names = ["high", "mid", "low", "middle", "near", "sun"];
    names.forEach((name, index) => {
      this.sky.style.setProperty(`--air-${name}`, scene.colors[index]);
    });
    this.orb.setAttribute("transform", `translate(${scene.x} ${scene.y})`);
    this.disc.setAttribute("mask", scene.moon ? this.moonMask : "none");
    if (this.title.textContent !== scene.title)
      this.title.textContent = scene.title;
    if (this.note.textContent !== scene.note)
      this.note.textContent = scene.note;
  }
}
