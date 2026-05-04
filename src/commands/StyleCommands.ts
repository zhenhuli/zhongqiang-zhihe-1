import { BaseCommand } from './BaseCommand';
import type { SelectionManager } from '../core/SelectionManager';

export class FontSizeCommand extends BaseCommand {
  private size: string;

  constructor(element: HTMLElement, selectionManager: SelectionManager, size: string) {
    super(element, selectionManager);
    this.size = size;
  }

  execute(): void {
    this.saveState();
    this.execCommand('fontSize', this.size);
  }

  getSize(): string {
    return this.queryCommandValue('fontSize');
  }
}

export class FontColorCommand extends BaseCommand {
  private color: string;

  constructor(element: HTMLElement, selectionManager: SelectionManager, color: string) {
    super(element, selectionManager);
    this.color = color;
  }

  execute(): void {
    this.saveState();
    this.execCommand('foreColor', this.color);
  }

  getColor(): string {
    return this.queryCommandValue('foreColor');
  }
}

export class BackgroundColorCommand extends BaseCommand {
  private color: string;

  constructor(element: HTMLElement, selectionManager: SelectionManager, color: string) {
    super(element, selectionManager);
    this.color = color;
  }

  execute(): void {
    this.saveState();
    this.execCommand('hiliteColor', this.color);
  }

  getColor(): string {
    return this.queryCommandValue('hiliteColor');
  }
}

export class LinkCommand extends BaseCommand {
  private url: string;

  constructor(element: HTMLElement, selectionManager: SelectionManager, url: string) {
    super(element, selectionManager);
    this.url = url;
  }

  execute(): void {
    this.saveState();
    if (this.url) {
      this.execCommand('createLink', this.url);
    } else {
      this.execCommand('unlink');
    }
  }

  canExecute(): boolean {
    return super.canExecute() && this.selectionManager.hasSelection();
  }

  getLinkHref(): string | null {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;

    const range = selection.getRangeAt(0);
    let current: Node | null = range.commonAncestorContainer;

    while (current && current !== this.editableElement) {
      if (current.nodeName.toLowerCase() === 'a') {
        return (current as HTMLAnchorElement).href;
      }
      current = current.parentNode;
    }

    return null;
  }
}

export class UnlinkCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('unlink');
  }

  canExecute(): boolean {
    return super.canExecute() && this.hasLinkSelection();
  }

  private hasLinkSelection(): boolean {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return false;

    const range = selection.getRangeAt(0);
    let current: Node | null = range.commonAncestorContainer;

    while (current && current !== this.editableElement) {
      if (current.nodeName.toLowerCase() === 'a') {
        return true;
      }
      current = current.parentNode;
    }

    return false;
  }
}

export class RemoveFormatCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('removeFormat');
  }
}

export class ClearFormatCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.editableElement.innerHTML = '';
  }
}
