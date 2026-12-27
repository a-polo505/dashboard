import { WidgetContainer } from "../widget/WidgetContainer.js";
import { AirWidgetRenderer } from "./airWidgetRender.js";

export class AirWidget {
  constructor() {
    this.airWidgetRenderer = new AirWidgetRenderer();
    this.airWidgetContainer = new WidgetContainer(
      this.airWidgetRenderer,
      "air-widget-container",
    );
    this.airWidgetContainer.addToDOM("widgets");
    this.airWidgetContainer.renderWidgetContent();

    this.refresh = () => {
      clearTimeout(this.timer);
      const now = new Date();
      this.airWidgetRenderer.update(now);
      if (!document.hidden) {
        const delay = 60000 - (now.getTime() % 60000);
        this.timer = setTimeout(this.refresh, delay);
      }
    };
    document.addEventListener("visibilitychange", this.refresh);
    this.refresh();
  }

  destroy() {
    clearTimeout(this.timer);
    document.removeEventListener("visibilitychange", this.refresh);
  }
}
