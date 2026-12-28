import { TooltipManager } from "../../ui/tooltip/TooltipManager.js";
import {
  getEndCoordinates,
  getArc,
  getArcBackground,
} from "./timeWidgetGeometry.js";

class SVGElementFactory {
  static createSVGElement(tagName, attributes = {}, textContent = null) {
    const namespace = "http://www.w3.org/2000/svg";
    const element = document.createElementNS(namespace, tagName);
    for (const [key, value] of Object.entries(attributes)) {
      element.setAttribute(key, value);
    }
    if (textContent !== null) {
      const textNode = document.createTextNode(textContent);
      element.appendChild(textNode);
    }
    return element;
  }

  static createCircle(attributes = {}) {
    return this.createSVGElement("circle", attributes);
  }

  static createPath(attributes = {}) {
    return this.createSVGElement("path", attributes);
  }

  static createText(attributes = {}, textContent = null) {
    return this.createSVGElement("text", attributes, textContent);
  }
}

class TimeWidgetRenderer {
  constructor() {
    this.tooltipManager = new TooltipManager();
  }

  render(elapsedPercentage) {
    this.tooltipManager.clearInteractions();
    const container = document.createElement("div");
    container.classList.add(
      "flex",
      "flex-col",
      "justify-between",
      "h-100",
      "wrapper",
      "gap-8",
    );

    const containerText = `
      <div class="flex flex-col align-center label">
              ${this.getHeaderText()}
          </div>
  `;

    container.innerHTML = containerText;

    container.appendChild(this.createTimeSVG(elapsedPercentage));
    return container;
  }

  createTimeSVG(elapsedPercentage) {
    const svg = SVGElementFactory.createSVGElement("svg", {
      id: "progress-circle",
      width: "100%",
      height: "100%",
      viewBox: "0 0 100 100",
    });
    const strokeWidth = 10.8;
    svg.appendChild(this.createGradient());
    const track = SVGElementFactory.createPath({
      class: "time-progress-track",
      fill: "none",
      "stroke-width": strokeWidth,
      stroke: "currentColor",
      d: getArcBackground(),
    });
    const progress = SVGElementFactory.createSVGElement("g", {
      fill: "none",
      "stroke-width": strokeWidth,
    });
    progress.appendChild(
      SVGElementFactory.createPath({
        stroke: "var(--time-progress-gradient-start)",
        "stroke-linecap": "round",
        d: getArc(Math.min(elapsedPercentage, 50)),
      }),
    );
    if (elapsedPercentage > 50) {
      progress.appendChild(
        SVGElementFactory.createPath({
          stroke: "url(#time-progress-gradient)",
          d: getArc(elapsedPercentage, 50),
        }),
      );
    }
    const tooltip = `Remaining time until end of day: ${(100 - elapsedPercentage).toFixed(1)}%`;
    this.tooltipManager.handleInteraction(track, tooltip);
    this.tooltipManager.handleInteraction(progress, tooltip);
    svg.append(track, progress);
    const [endX, endY] = getEndCoordinates(elapsedPercentage);
    svg.appendChild(
      SVGElementFactory.createCircle({
        class: "time-progress-marker",
        cx: endX,
        cy: endY,
        r: strokeWidth / 2,
        "pointer-events": "none",
        fill: "currentColor",
      }),
    );
    svg.appendChild(
      SVGElementFactory.createText(
        {
          x: 50,
          y: 50,
          "text-anchor": "middle",
          id: "svgText",
          "alignment-baseline": "central",
        },
        `${Number(elapsedPercentage).toFixed(1)}%`,
      ),
    );
    return svg;
  }

  createGradient() {
    const gradient = SVGElementFactory.createSVGElement("linearGradient", {
      id: "time-progress-gradient",
      gradientUnits: "userSpaceOnUse",
      x1: 50,
      y1: 90,
      x2: 50,
      y2: 10,
    });
    gradient.appendChild(
      SVGElementFactory.createSVGElement("stop", {
        class: "time-progress-gradient-start",
        offset: "0%",
      }),
    );
    // Project equal angular steps onto the vertical gradient of the left semicircle.
    if (window.CSS?.supports?.("color", "color-mix(in srgb, red, blue)")) {
      for (let step = 1; step < 10; step++) {
        const fraction = step / 10;
        gradient.appendChild(
          SVGElementFactory.createSVGElement("stop", {
            offset: (1 - Math.cos(Math.PI * fraction)) / 2,
            "stop-color": `color-mix(in srgb, var(--time-progress-gradient-start), var(--time-progress-gradient-end) ${step * 10}%)`,
          }),
        );
      }
    }
    gradient.appendChild(
      SVGElementFactory.createSVGElement("stop", {
        class: "time-progress-gradient-end",
        offset: "100%",
      }),
    );
    return gradient;
  }

  getHeaderText() {
    return "Day’s progress";
  }
}

export { TimeWidgetRenderer };
