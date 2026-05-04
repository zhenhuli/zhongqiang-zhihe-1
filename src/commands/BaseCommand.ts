import type { Command, SelectionRange } from '../types';
import type { SelectionManager } from '../core/SelectionManager';
import {
  safeExecCommand,
  safeQueryCommandState,
  safeQueryCommandValue
} from '../utils/documentCommands';

export abstract class BaseCommand implements Command {
  protected editableElement: HTMLElement;
  protected selectionManager: SelectionManager;
  protected savedSelection: SelectionRange | null = null;
  protected previousContent: string = '';

  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    this.editableElement = element;
    this.selectionManager = selectionManager;
  }

  abstract execute(): void;

  undo(): void {
    if (this.previousContent) {
      this.editableElement.innerHTML = this.previousContent;
      this.selectionManager.restoreSelection(this.savedSelection);
    }
  }

  canExecute(): boolean {
    return this.editableElement.contentEditable === 'true';
  }

  protected saveState(): void {
    this.previousContent = this.editableElement.innerHTML;
    this.savedSelection = this.selectionManager.saveSelection();
  }

  protected execCommand(command: string, value?: string): void {
    safeExecCommand(command, value);
  }

  protected queryCommandState(command: string): boolean {
    return safeQueryCommandState(command);
  }

  protected queryCommandValue(command: string): string {
    return safeQueryCommandValue(command);
  }
}
