import type { Plugin, RichTextEditorApi } from '../types';

const DEFAULT_COLORS = [
  '#000000', '#434343', '#666666', '#999999', '#b7b7b7', '#cccccc', '#d9d9d9', '#efefef',
  '#f33', '#f60', '#f90', '#fc0', '#3c0', '#0c9', '#09f', '#60f',
  '#f03', '#f30', '#f60', '#f90', '#3f0', '#0f9', '#06f', '#90f',
  '#faa', '#fca', '#ffa', '#ffc', '#cfc', '#cff', '#ccf', '#fcf'
];

const DEFAULT_BUTTON_CONFIG = {
  name: 'fontColor',
  command: 'openFontColorPicker',
  icon: 'A',
  title: '字体颜色'
};

interface FontColorPluginOptions {
  colors?: string[];
  buttonConfig?: {
    name?: string;
    icon?: string;
    title?: string;
  };
}

export class FontColorPlugin implements Plugin {
  name = 'FontColorPlugin';
  version = '1.0.0';
  description = 'Font color picker plugin for Rich Text Editor';

  private editor: RichTextEditorApi | null = null;
  private options: FontColorPluginOptions;
  private pickerContainer: HTMLDivElement | null = null;
  private isPickerOpen = false;
  private pickerId: string;

  constructor(options: FontColorPluginOptions = {}) {
    this.options = options;
    this.pickerId = `font-color-picker-${Date.now()}`;
  }

  install(editor: RichTextEditorApi): void {
    this.editor = editor;

    const buttonConfig = {
      name: this.options.buttonConfig?.name || DEFAULT_BUTTON_CONFIG.name,
      command: DEFAULT_BUTTON_CONFIG.command,
      icon: this.options.buttonConfig?.icon || DEFAULT_BUTTON_CONFIG.icon,
      title: this.options.buttonConfig?.title || DEFAULT_BUTTON_CONFIG.title
    };

    editor.addToolbarButton({
      name: 'separator-font-color',
      command: 'separator',
      icon: '|',
      title: ''
    });

    editor.addToolbarButton(buttonConfig);

    this.bindEditorEvents();
  }

  private bindEditorEvents(): void {
    if (!this.editor) return;

    this.editor.addCommand('openFontColorPicker', {
      execute: () => this.toggleColorPicker(),
      undo: () => {},
      canExecute: () => true
    });

    this.editor.addCommand('applyFontColor', {
      execute: () => {},
      undo: () => {},
      canExecute: () => true
    });

    document.addEventListener('click', this.handleDocumentClick.bind(this));
  }

  private handleDocumentClick(event: MouseEvent): void {
    if (!this.isPickerOpen || !this.pickerContainer) return;

    const target = event.target as Node;
    if (
      !this.pickerContainer.contains(target) &&
      !(target as HTMLElement).closest('[data-name="fontColor"]')
    ) {
      this.closeColorPicker();
    }
  }

  private toggleColorPicker(): void {
    if (this.isPickerOpen) {
      this.closeColorPicker();
    } else {
      this.openColorPicker();
    }
  }

  private openColorPicker(): void {
    if (!this.editor || this.isPickerOpen) return;

    const container = this.editor.getContainerElement();
    this.createColorPicker(container);
    this.isPickerOpen = true;
  }

  private closeColorPicker(): void {
    if (this.pickerContainer) {
      this.pickerContainer.remove();
      this.pickerContainer = null;
    }
    this.isPickerOpen = false;
  }

  private createColorPicker(container: HTMLElement): void {
    const colors = this.options.colors || DEFAULT_COLORS;

    this.pickerContainer = document.createElement('div');
    this.pickerContainer.id = this.pickerId;
    this.pickerContainer.className = 'rte-font-color-picker';

    const title = document.createElement('div');
    title.className = 'rte-font-color-picker-title';
    title.textContent = '选择字体颜色';
    this.pickerContainer.appendChild(title);

    const colorsGrid = document.createElement('div');
    colorsGrid.className = 'rte-font-color-picker-grid';

    colors.forEach((color) => {
      const colorBtn = document.createElement('button');
      colorBtn.type = 'button';
      colorBtn.className = 'rte-font-color-picker-btn';
      colorBtn.style.backgroundColor = color;
      colorBtn.title = color;
      colorBtn.dataset.color = color;

      colorBtn.addEventListener('click', () => {
        this.applyColor(color);
      });

      colorsGrid.appendChild(colorBtn);
    });

    this.pickerContainer.appendChild(colorsGrid);

    const customRow = document.createElement('div');
    customRow.className = 'rte-font-color-picker-custom';

    const customInput = document.createElement('input');
    customInput.type = 'color';
    customInput.className = 'rte-font-color-picker-input';
    customInput.value = '#000000';
    customInput.addEventListener('change', (e) => {
      const target = e.target as HTMLInputElement;
      this.applyColor(target.value);
    });

    customRow.appendChild(customInput);
    this.pickerContainer.appendChild(customRow);

    container.appendChild(this.pickerContainer);

    this.positionPicker();
  }

  private positionPicker(): void {
    if (!this.pickerContainer || !this.editor) return;

    const button = this.editor.getContainerElement().querySelector(
      '[data-name="fontColor"]'
    ) as HTMLElement;

    if (button) {
      const rect = button.getBoundingClientRect();
      const containerRect = this.editor.getContainerElement().getBoundingClientRect();

      this.pickerContainer.style.position = 'absolute';
      this.pickerContainer.style.top = `${rect.bottom - containerRect.top + 5}px`;
      this.pickerContainer.style.left = `${rect.left - containerRect.left}px`;
      this.pickerContainer.style.zIndex = '1000';
    }
  }

  private applyColor(color: string): void {
    if (!this.editor) return;

    this.editor.executeCommand('fontColor', color);

    this.editor.focus();
    this.closeColorPicker();
  }

  destroy(): void {
    document.removeEventListener('click', this.handleDocumentClick.bind(this));
    this.closeColorPicker();
    this.editor = null;
  }
}

export const createFontColorPlugin = (options?: FontColorPluginOptions): FontColorPlugin => {
  return new FontColorPlugin(options);
};

export default FontColorPlugin;
