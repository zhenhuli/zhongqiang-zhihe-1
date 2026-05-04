import { BaseCommand } from './BaseCommand';
import type { SelectionManager } from '../core/SelectionManager';

export class AlignLeftCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('justifyLeft');
  }

  isActive(): boolean {
    return this.queryCommandValue('justifyFull') === 'left';
  }
}

export class AlignCenterCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('justifyCenter');
  }

  isActive(): boolean {
    return this.queryCommandValue('justifyFull') === 'center';
  }
}

export class AlignRightCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('justifyRight');
  }

  isActive(): boolean {
    return this.queryCommandValue('justifyFull') === 'right';
  }
}

export class AlignJustifyCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    this.execCommand('justifyFull');
  }

  isActive(): boolean {
    return this.queryCommandValue('justifyFull') === 'full';
  }
}
