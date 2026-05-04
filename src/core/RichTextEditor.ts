import { CommandManager } from './CommandManager';
import { SelectionManager } from './SelectionManager';
import { Toolbar, DEFAULT_TOOLBAR_BUTTONS } from './Toolbar';
import {
  BoldCommand,
  ItalicCommand,
  UnderlineCommand,
  StrikeThroughCommand,
  SubscriptCommand,
  SuperscriptCommand
} from '../commands/FormatCommands';
import {
  OrderedListCommand,
  UnorderedListCommand,
  IndentCommand,
  OutdentCommand
} from '../commands/ListCommands';
import {
  AlignLeftCommand,
  AlignCenterCommand,
  AlignRightCommand,
  AlignJustifyCommand
} from '../commands/AlignCommands';
import type { EditorOptions, ToolbarButtonConfig } from '../types';
import type { Command } from '../types';
import { safeQueryCommandState } from '../utils/documentCommands';

export class RichTextEditor {
  private outerContainer: HTMLElement;
  private container: HTMLElement;
  private editableElement: HTMLElement;
  private options: EditorOptions;
  private commandManager: CommandManager;
  private selectionManager: SelectionManager;
  private toolbar: Toolbar | null = null;
  private isInitialized: boolean = false;
  private isDestroyed: boolean = false;

  private boundOnInput: () => void;
  private boundOnFocus: () => void;
  private boundOnBlur: () => void;
  private boundOnSelectionChange: () => void;

  constructor(container: HTMLElement | string, options: EditorOptions = {}) {
    this.options = options;
    this.outerContainer = this.resolveContainer(container);

    this.boundOnInput = this.onInput.bind(this);
    this.boundOnFocus = this.onFocus.bind(this);
    this.boundOnBlur = this.onBlur.bind(this);
    this.boundOnSelectionChange = this.onSelectionChange.bind(this);

    this.container = document.createElement('div');
    this.container.className = 'rte-container';
    this.outerContainer.appendChild(this.container);

    this.editableElement = document.createElement('div');

    this.selectionManager = new SelectionManager(this.editableElement);
    this.commandManager = new CommandManager();

    this.init();
  }

  private resolveContainer(container: HTMLElement | string): HTMLElement {
    if (typeof container === 'string') {
      const element = document.querySelector<HTMLElement>(container);
      if (!element) {
        throw new Error(`Container element not found: ${container}`);
      }
      return element;
    }
    return container;
  }

  private init(): void {
    if (this.isInitialized) return;

    this.editableElement = document.createElement('div');
    this.editableElement.className = 'rte-editable';
    this.editableElement.contentEditable = 'true';
    this.editableElement.setAttribute('role', 'textbox');
    this.editableElement.setAttribute('aria-multiline', 'true');

    if (this.options.placeholder) {
      this.editableElement.setAttribute('data-placeholder', this.options.placeholder);
    }

    if (this.options.initialContent) {
      this.editableElement.innerHTML = this.options.initialContent;
    }

    this.container.appendChild(this.editableElement);

    this.selectionManager = new SelectionManager(this.editableElement);
    this.commandManager = new CommandManager();

    this.toolbar = new Toolbar(this.container, {
      buttons: this.options.toolbar?.buttons as ToolbarButtonConfig[] || DEFAULT_TOOLBAR_BUTTONS,
      show: this.options.toolbar?.show !== false,
      onButtonClick: this.handleToolbarClick.bind(this)
    });

    this.bindEvents();
    this.isInitialized = true;
    this.updatePlaceholderState();
    this.updateToolbarState();
  }

  private bindEvents(): void {
    this.editableElement.addEventListener('input', this.boundOnInput);
    this.editableElement.addEventListener('focus', this.boundOnFocus);
    this.editableElement.addEventListener('blur', this.boundOnBlur);
    document.addEventListener('selectionchange', this.boundOnSelectionChange);
  }

  private unbindEvents(): void {
    this.editableElement.removeEventListener('input', this.boundOnInput);
    this.editableElement.removeEventListener('focus', this.boundOnFocus);
    this.editableElement.removeEventListener('blur', this.boundOnBlur);
    document.removeEventListener('selectionchange', this.boundOnSelectionChange);
  }

  private onInput(): void {
    this.updatePlaceholderState();
    this.updateToolbarState();

    if (this.options.onContentChange) {
      this.options.onContentChange(this.editableElement.innerHTML);
    }
  }

  private onFocus(): void {
    this.container.classList.add('rte-focused');
    if (this.options.onFocus) {
      this.options.onFocus();
    }
  }

  private onBlur(): void {
    this.container.classList.remove('rte-focused');
    if (this.options.onBlur) {
      this.options.onBlur();
    }
  }

  private onSelectionChange(): void {
    if (this.isDestroyed) return;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    if (this.container.contains(range.commonAncestorContainer)) {
      this.updateToolbarState();
    }
  }

  private handleToolbarClick(command: string): void {
    this.executeCommand(command);
  }

  private updatePlaceholderState(): void {
    if (!this.options.placeholder) return;

    const content = this.editableElement.textContent?.trim() || '';
    if (content === '') {
      this.editableElement.classList.add('rte-empty');
    } else {
      this.editableElement.classList.remove('rte-empty');
    }
  }

  private updateToolbarState(): void {
    if (!this.toolbar) return;

    this.toolbar.setButtonDisabled('undo', !this.commandManager.canUndo());
    this.toolbar.setButtonDisabled('redo', !this.commandManager.canRedo());

    const formatStates: Record<string, string> = {
      'bold': 'bold',
      'italic': 'italic',
      'underline': 'underline',
      'strikeThrough': 'strikeThrough'
    };

    Object.entries(formatStates).forEach(([name, command]) => {
      const isActive = safeQueryCommandState(command);
      this.toolbar?.setActiveButton(name, isActive);
    });
  }

  private createCommand(commandName: string, _value?: string): Command | null {
    switch (commandName) {
      case 'bold':
        return new BoldCommand(this.editableElement, this.selectionManager);
      case 'italic':
        return new ItalicCommand(this.editableElement, this.selectionManager);
      case 'underline':
        return new UnderlineCommand(this.editableElement, this.selectionManager);
      case 'strikeThrough':
        return new StrikeThroughCommand(this.editableElement, this.selectionManager);
      case 'subscript':
        return new SubscriptCommand(this.editableElement, this.selectionManager);
      case 'superscript':
        return new SuperscriptCommand(this.editableElement, this.selectionManager);
      case 'insertOrderedList':
        return new OrderedListCommand(this.editableElement, this.selectionManager);
      case 'insertUnorderedList':
        return new UnorderedListCommand(this.editableElement, this.selectionManager);
      case 'indent':
        return new IndentCommand(this.editableElement, this.selectionManager);
      case 'outdent':
        return new OutdentCommand(this.editableElement, this.selectionManager);
      case 'justifyLeft':
        return new AlignLeftCommand(this.editableElement, this.selectionManager);
      case 'justifyCenter':
        return new AlignCenterCommand(this.editableElement, this.selectionManager);
      case 'justifyRight':
        return new AlignRightCommand(this.editableElement, this.selectionManager);
      case 'justifyFull':
        return new AlignJustifyCommand(this.editableElement, this.selectionManager);
      case 'undo':
        return {
          execute: () => this.commandManager.undo(),
          undo: () => {},
          canExecute: () => this.commandManager.canUndo()
        };
      case 'redo':
        return {
          execute: () => this.commandManager.redo(),
          undo: () => {},
          canExecute: () => this.commandManager.canRedo()
        };
      default:
        return null;
    }
  }

  executeCommand(commandName: string, value?: string): void {
    if (this.isDestroyed) return;

    if (commandName === 'undo') {
      this.commandManager.undo();
      this.updateToolbarState();
      return;
    }

    if (commandName === 'redo') {
      this.commandManager.redo();
      this.updateToolbarState();
      return;
    }

    const command = this.createCommand(commandName, value);
    if (command) {
      this.commandManager.execute(command);
      this.updateToolbarState();
      this.onInput();
    }
  }

  getContent(): string {
    return this.editableElement.innerHTML;
  }

  getTextContent(): string {
    return this.editableElement.textContent || '';
  }

  setContent(content: string): void {
    if (this.isDestroyed) return;
    this.editableElement.innerHTML = content;
    this.updatePlaceholderState();
    this.commandManager.clear();
    this.updateToolbarState();

    if (this.options.onContentChange) {
      this.options.onContentChange(content);
    }
  }

  focus(): void {
    if (this.isDestroyed) return;
    this.editableElement.focus();
  }

  blur(): void {
    if (this.isDestroyed) return;
    this.editableElement.blur();
  }

  clear(): void {
    if (this.isDestroyed) return;
    this.setContent('');
  }

  canUndo(): boolean {
    return this.commandManager.canUndo();
  }

  canRedo(): boolean {
    return this.commandManager.canRedo();
  }

  undo(): void {
    this.commandManager.undo();
    this.updateToolbarState();
    this.onInput();
  }

  redo(): void {
    this.commandManager.redo();
    this.updateToolbarState();
    this.onInput();
  }

  getEditableElement(): HTMLElement {
    return this.editableElement;
  }

  getContainerElement(): HTMLElement {
    return this.container;
  }

  getToolbar(): Toolbar | null {
    return this.toolbar;
  }

  destroy(): void {
    if (this.isDestroyed) return;

    this.unbindEvents();

    if (this.toolbar) {
      this.toolbar.destroy();
      this.toolbar = null;
    }

    this.commandManager.clear();
    this.outerContainer.innerHTML = '';
    this.isDestroyed = true;
  }

  isEditorDestroyed(): boolean {
    return this.isDestroyed;
  }
}
