import "./styles/air-widget.css";
import "./styles/air-preview.css";
import { AirWidgetRenderer } from "./components/widgets/airWidget/airWidgetRender.js";
import { getSkyAtHour } from "./components/widgets/airWidget/livingSky.js";

const names = {
  dawn: "Світанок",
  morning: "Ранок",
  noon: "День",
  afternoon: "Надвечір’я",
  evening: "Вечір",
  night: "Ніч",
};
const renderer = new AirWidgetRenderer();
document.querySelector("#preview").append(renderer.render());
const slider = document.querySelector("#minute");
const smooth = document.querySelector('[role="switch"]');
const button = document.querySelector("button");
const output = document.querySelector("output");
const period = document.querySelector("#period");
const minutesPerDay = 1440;
let timer;

function render() {
  const minute = slider.valueAsNumber;
  const scene = getSkyAtHour(minute / 60, smooth.checked);
  renderer.renderScene(scene);
  const time = [Math.floor(minute / 60), minute % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  output.value = time;
  slider.setAttribute("aria-valuetext", time);
  if (period.textContent !== names[scene.period])
    period.textContent = names[scene.period];
}

function updatePalette() {
  document
    .querySelector("#preview")
    .classList.toggle("soft-ink", smooth.checked);
  const stops = [];
  for (let m = 0; m < minutesPerDay; m += 5) {
    const color = getSkyAtHour(m / 60, smooth.checked).palette.surface;
    const position = (100 * m) / minutesPerDay;
    const end = (100 * (m + 5)) / minutesPerDay;
    stops.push(`${color} ${position}%${smooth.checked ? "" : " " + end + "%"}`);
  }
  slider.style.setProperty(
    "--spectrum",
    `linear-gradient(90deg, ${stops.join(",")})`,
  );
  render();
}

function stop() {
  clearInterval(timer);
  timer = null;
  button.textContent = "Відтворити добу";
}

button.addEventListener("click", () => {
  if (timer) return stop();
  button.textContent = "Пауза";
  let elapsed = 0;
  timer = setInterval(() => {
    slider.valueAsNumber = (slider.valueAsNumber + 2) % minutesPerDay;
    render();
    elapsed += 2;
    if (elapsed >= minutesPerDay) stop();
  }, 40);
});
slider.addEventListener("input", () => {
  stop();
  render();
});
smooth.addEventListener("change", updatePalette);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
updatePalette();
