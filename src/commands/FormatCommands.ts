import { BaseCommand } from './BaseCommand';
import type { SelectionManager } from '../core/SelectionManager';

export class BoldCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('bold');
  }

  isActive(): boolean {
    return this.queryCommandState('bold');
  }
}

export class ItalicCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('italic');
  }

  isActive(): boolean {
    return this.queryCommandState('italic');
  }
}

export class UnderlineCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('underline');
  }

  isActive(): boolean {
    return this.queryCommandState('underline');
  }
}

export class StrikeThroughCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('strikeThrough');
  }

  isActive(): boolean {
    return this.queryCommandState('strikeThrough');
  }
}

export class SubscriptCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('subscript');
  }

  isActive(): boolean {
    return this.queryCommandState('subscript');
  }
}

export class SuperscriptCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('superscript');
  }

  isActive(): boolean {
    return this.queryCommandState('superscript');
  }
}
