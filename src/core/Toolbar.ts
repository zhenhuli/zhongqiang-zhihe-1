import type { ToolbarButtonConfig } from '../types';

export type ToolbarButtonClickHandler = (command: string) => void;

export interface ToolbarOptions {
  buttons?: ToolbarButtonConfig[];
  show?: boolean;
  onButtonClick?: ToolbarButtonClickHandler;
}

export const DEFAULT_TOOLBAR_BUTTONS: ToolbarButtonConfig[] = [
  { name: 'bold', command: 'bold', icon: 'B', title: '加粗' },
  { name: 'italic', command: 'italic', icon: 'I', title: '斜体' },
  { name: 'underline', command: 'underline', icon: 'U', title: '下划线' },
  { name: 'strikeThrough', command: 'strikeThrough', icon: 'S', title: '删除线' },
  { name: 'separator1', command: 'separator', icon: '|', title: '' },
  { name: 'alignLeft', command: 'justifyLeft', icon: '≪', title: '左对齐' },
  { name: 'alignCenter', command: 'justifyCenter', icon: '≫', title: '居中' },
  { name: 'alignRight', command: 'justifyRight', icon: '≫', title: '右对齐' },
  { name: 'separator2', command: 'separator', icon: '|', title: '' },
  { name: 'orderedList', command: 'insertOrderedList', icon: '1.', title: '有序列表' },
  { name: 'unorderedList', command: 'insertUnorderedList', icon: '•', title: '无序列表' },
  { name: 'separator3', command: 'separator', icon: '|', title: '' },
  { name: 'undo', command: 'undo', icon: '↶', title: '撤销' },
  { name: 'redo', command: 'redo', icon: '↷', title: '重做' }
];

export class Toolbar {
  private element: HTMLElement;
  private buttons: Map<string, HTMLButtonElement> = new Map();
  private onButtonClick: ToolbarButtonClickHandler | undefined;

  constructor(container: HTMLElement, options: ToolbarOptions = {}) {
    this.onButtonClick = options.onButtonClick;
    this.element = this.createToolbar();

    const buttons = options.buttons || DEFAULT_TOOLBAR_BUTTONS;
    this.renderButtons(buttons);

    if (options.show !== false) {
      container.insertBefore(this.element, container.firstChild);
    }
  }

  private createToolbar(): HTMLElement {
    const toolbar = document.createElement('div');
    toolbar.className = 'rte-toolbar';
    toolbar.setAttribute('role', 'toolbar');
    toolbar.setAttribute('aria-label', 'Rich Text Editor Toolbar');
    return toolbar;
  }

  private renderButtons(buttons: ToolbarButtonConfig[]): void {
    buttons.forEach((buttonConfig) => {
      if (buttonConfig.command === 'separator') {
        const separator = document.createElement('span');
        separator.className = 'rte-toolbar-separator';
        this.element.appendChild(separator);
        return;
      }

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'rte-toolbar-button';
      button.dataset.command = buttonConfig.command;
      button.dataset.name = buttonConfig.name;
      button.setAttribute('title', buttonConfig.title);
      button.setAttribute('aria-label', buttonConfig.title);
      button.innerHTML = buttonConfig.icon;

      button.addEventListener('click', () => {
        this.handleButtonClick(buttonConfig.command);
      });

      this.element.appendChild(button);
      this.buttons.set(buttonConfig.name, button);
    });
  }

  private handleButtonClick(command: string): void {
    if (this.onButtonClick) {
      this.onButtonClick(command);
    }
  }

  setActiveButton(name: string, active: boolean): void {
    const button = this.buttons.get(name);
    if (button) {
      if (active) {
        button.classList.add('rte-toolbar-button-active');
      } else {
        button.classList.remove('rte-toolbar-button-active');
      }
    }
  }

  setButtonDisabled(name: string, disabled: boolean): void {
    const button = this.buttons.get(name);
    if (button) {
      button.disabled = disabled;
    }
  }

  getElement(): HTMLElement {
    return this.element;
  }

  destroy(): void {
    this.buttons.forEach((button) => {
      button.removeEventListener('click', () => {});
    });
    this.buttons.clear();
    this.element.remove();
  }
}
