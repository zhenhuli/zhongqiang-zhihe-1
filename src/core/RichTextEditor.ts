import { CommandManager } from './CommandManager';
import { SelectionManager } from './SelectionManager';
import { Toolbar, DEFAULT_TOOLBAR_BUTTONS } from './Toolbar';
import { PluginManager } from './PluginManager';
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
import {
  HeadingCommand,
  ParagraphCommand,
  BlockquoteCommand,
  CodeCommand,
  HorizontalRuleCommand
} from '../commands/BlockCommands';
import {
  RemoveFormatCommand,
  FontColorCommand,
  BackgroundColorCommand
} from '../commands/StyleCommands';
import type {
  EditorOptions,
  ToolbarButtonConfig,
  Command,
  Plugin,
  RichTextEditorApi,
  PluginEvent
} from '../types';
import { safeQueryCommandState } from '../utils/documentCommands';

export class RichTextEditor implements RichTextEditorApi {
  private outerContainer: HTMLElement;
  private container: HTMLElement;
  private editableElement: HTMLElement;
  private options: EditorOptions;
  private commandManager: CommandManager;
  private selectionManager: SelectionManager;
  private pluginManager: PluginManager;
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
    this.pluginManager = new PluginManager(this);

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

    if (this.options.plugins && this.options.plugins.length > 0) {
      this.options.plugins.forEach((plugin) => {
        this.installPlugin(plugin);
      });
    }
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

    const content = this.editableElement.innerHTML;
    this.pluginManager.emit('contentChange', content);

    if (this.options.onContentChange) {
      this.options.onContentChange(content);
    }
  }

  private onFocus(): void {
    this.container.classList.add('rte-focused');
    this.pluginManager.emit('focus');
    if (this.options.onFocus) {
      this.options.onFocus();
    }
  }

  private onBlur(): void {
    this.container.classList.remove('rte-focused');
    this.pluginManager.emit('blur');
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
      this.pluginManager.emit('selectionChange', this.selectionManager.saveSelection());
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

  private createCommand(commandName: string, value?: string): Command | null {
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
      case 'heading':
        return new HeadingCommand(
          this.editableElement,
          this.selectionManager,
          value || 'h1'
        );
      case 'h1':
        return new HeadingCommand(this.editableElement, this.selectionManager, 'h1');
      case 'h2':
        return new HeadingCommand(this.editableElement, this.selectionManager, 'h2');
      case 'h3':
        return new HeadingCommand(this.editableElement, this.selectionManager, 'h3');
      case 'h4':
        return new HeadingCommand(this.editableElement, this.selectionManager, 'h4');
      case 'h5':
        return new HeadingCommand(this.editableElement, this.selectionManager, 'h5');
      case 'h6':
        return new HeadingCommand(this.editableElement, this.selectionManager, 'h6');
      case 'paragraph':
        return new ParagraphCommand(this.editableElement, this.selectionManager);
      case 'blockquote':
        return new BlockquoteCommand(this.editableElement, this.selectionManager);
      case 'code':
        return new CodeCommand(this.editableElement, this.selectionManager);
      case 'insertHorizontalRule':
        return new HorizontalRuleCommand(this.editableElement, this.selectionManager);
      case 'removeFormat':
        return new RemoveFormatCommand(this.editableElement, this.selectionManager);
      case 'fontColor':
      case 'foreColor':
        return new FontColorCommand(
          this.editableElement,
          this.selectionManager,
          value || '#000000'
        );
      case 'backgroundColor':
      case 'hiliteColor':
        return new BackgroundColorCommand(
          this.editableElement,
          this.selectionManager,
          value || '#ffff00'
        );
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
        if (this.pluginManager.hasCommand(commandName)) {
          return this.pluginManager.getCommand(commandName) || null;
        }
        return null;
    }
  }

  executeCommand(commandName: string, value?: string): void {
    if (this.isDestroyed) return;

    this.pluginManager.emit('beforeCommand', commandName, value);

    if (commandName === 'undo') {
      this.commandManager.undo();
      this.updateToolbarState();
      this.pluginManager.emit('afterCommand', commandName, value);
      return;
    }

    if (commandName === 'redo') {
      this.commandManager.redo();
      this.updateToolbarState();
      this.pluginManager.emit('afterCommand', commandName, value);
      return;
    }

    if (this.pluginManager.hasCommand(commandName)) {
      this.pluginManager.executeCustomCommand(commandName);
      this.pluginManager.emit('afterCommand', commandName, value);
      return;
    }

    const command = this.createCommand(commandName, value);
    if (command) {
      this.commandManager.execute(command);
      this.updateToolbarState();
      this.onInput();
    }

    this.pluginManager.emit('afterCommand', commandName, value);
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

    this.pluginManager.emit('contentChange', content);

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

  addToolbarButton(config: ToolbarButtonConfig): void {
    if (this.toolbar) {
      this.toolbar.addButton(config);
    }
  }

  addCommand(name: string, command: Command): void {
    this.pluginManager.addCommand(name, command);
  }

  on(event: PluginEvent, callback: (...args: unknown[]) => void): void {
    this.pluginManager.on(event, callback);
  }

  off(event: PluginEvent, callback: (...args: unknown[]) => void): void {
    this.pluginManager.off(event, callback);
  }

  installPlugin(plugin: Plugin): void {
    this.pluginManager.install(plugin);
  }

  uninstallPlugin(pluginName: string): void {
    this.pluginManager.uninstall(pluginName);
  }

  getPlugins(): Plugin[] {
    return this.pluginManager.getPlugins();
  }

  getPlugin(name: string): Plugin | undefined {
    return this.pluginManager.getPlugin(name);
  }

  destroy(): void {
    if (this.isDestroyed) return;

    this.pluginManager.destroy();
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
