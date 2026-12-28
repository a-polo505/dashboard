/** @jest-environment jsdom */

import { TimeWidgetRenderer } from "../src/components/widgets/timeWidget/timeWidgetRender.js";

describe("Day's progress colors", () => {
  const renderer = new TimeWidgetRenderer();
  afterEach(() => renderer.tooltipManager.clearInteractions());

  test.each([
    [0, "0.0%"],
    ["45.56", "45.6%"],
    [85.28, "85.3%"],
    [100, "100.0%"],
  ])("shows one decimal and one marker at %s percent", (progress, label) => {
    const svg = renderer.render(progress);
    expect(svg.querySelector("#svgText").textContent).toBe(label);
    expect(svg.querySelectorAll(".time-progress-marker")).toHaveLength(1);
    expect(svg.querySelector("g path").getAttribute("stroke-linecap")).toBe(
      "round",
    );
  });

  test.each([0, 5, 25, "49.99", "50.00"])(
    "only shows mint at %s percent",
    (progress) => {
      const arcs = renderer.render(progress).querySelectorAll("g path");
      expect(arcs).toHaveLength(1);
      expect(arcs[0].getAttribute("stroke")).toBe(
        "var(--time-progress-gradient-start)",
      );
    },
  );

  test.each(["50.01", 65, 85, 100])(
    "anchors the gradient to the second half at %s percent",
    (progress) => {
      const svg = renderer.render(progress);
      const [mint, transition] = svg.querySelectorAll("g path");
      const gradient = svg.querySelector("linearGradient");
      expect(gradient.getAttribute("gradientUnits")).toBe("userSpaceOnUse");
      expect(gradient.getAttribute("y1")).toBe("90");
      expect(gradient.getAttribute("y2")).toBe("10");
      expect(transition.getAttribute("stroke")).toBe(`url(#${gradient.id})`);
      const bottom = mint.getAttribute("d").split(" ").pop();
      expect(bottom.split(",").map(Number)[1]).toBe(90);
      expect(transition.getAttribute("d")).toMatch(`M${bottom} A40,40 0 0,1 `);
      const end = svg.querySelector(".time-progress-marker:last-of-type");
      expect(transition.getAttribute("d")).toContain(
        `${end.getAttribute("cx")},${end.getAttribute("cy")}`,
      );
    },
  );
});
