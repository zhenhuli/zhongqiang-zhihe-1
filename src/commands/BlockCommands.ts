import { BaseCommand } from './BaseCommand';
import type { SelectionManager } from '../core/SelectionManager';
import { safeExecCommand, safeQueryCommandValue } from '../utils/documentCommands';

export class HeadingCommand extends BaseCommand {
  private level: string;

  constructor(element: HTMLElement, selectionManager: SelectionManager, level: string) {
    super(element, selectionManager);
    this.level = level;
  }

  execute(): void {
    this.saveState();
    safeExecCommand('formatBlock', this.level);
  }

  isActive(): boolean {
    return safeQueryCommandValue('formatBlock') === this.level;
  }

  getLevel(): string {
    return this.level;
  }
}

export class ParagraphCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    safeExecCommand('formatBlock', 'p');
  }

  isActive(): boolean {
    const format = safeQueryCommandValue('formatBlock');
    return format === 'p' || format === '' || format === 'div';
  }
}

export class BlockquoteCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    safeExecCommand('formatBlock', 'blockquote');
  }

  isActive(): boolean {
    return safeQueryCommandValue('formatBlock') === 'blockquote';
  }
}

export class CodeCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    safeExecCommand('formatBlock', 'pre');
  }

  isActive(): boolean {
    return safeQueryCommandValue('formatBlock') === 'pre';
  }
}

export class HorizontalRuleCommand extends BaseCommand {
  constructor(element: HTMLElement, selectionManager: SelectionManager) {
    super(element, selectionManager);
  }

  execute(): void {
    this.saveState();
    safeExecCommand('insertHorizontalRule');
  }
}

export class FormatBlockCommand extends BaseCommand {
  private tag: string;

  constructor(element: HTMLElement, selectionManager: SelectionManager, tag: string) {
    super(element, selectionManager);
    this.tag = tag;
  }

  execute(): void {
    this.saveState();
    safeExecCommand('formatBlock', this.tag);
  }

  isActive(): boolean {
    return safeQueryCommandValue('formatBlock') === this.tag;
  }

  getTag(): string {
    return this.tag;
  }
}
