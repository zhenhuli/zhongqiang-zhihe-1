import { BaseCommand } from './BaseCommand';
import type { SelectionManager } from '../core/SelectionManager';

export class OrderedListCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('insertOrderedList');
  }

  isActive(): boolean {
    return this.queryCommandState('insertOrderedList');
  }
}

export class UnorderedListCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('insertUnorderedList');
  }

  isActive(): boolean {
    return this.queryCommandState('insertUnorderedList');
  }
}

export class IndentCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('indent');
  }

  canExecute(): boolean {
    return super.canExecute() && this.hasSelection();
  }

  private hasSelection(): boolean {
    const selection = window.getSelection();
    return selection !== null && !selection.isCollapsed;
  }
}

export class OutdentCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('outdent');
  }

  canExecute(): boolean {
    return super.canExecute() && this.hasSelection();
  }

  private hasSelection(): boolean {
    const selection = window.getSelection();
    return selection !== null && !selection.isCollapsed;
  }
}
