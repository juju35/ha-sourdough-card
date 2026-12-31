import { SourdoughCard } from "./card.js";

export class SourdoughMiniCard extends SourdoughCard {
  mini = true;

  static getConfigElement() {
    const editor = SourdoughCard.getConfigElement();
    editor.mini = true;
    return editor;
  }

  getGridOptions() {
    return this.open ? { columns: 12, min_columns: 6 } : { columns: 6, min_columns: 6 };
  }
}
