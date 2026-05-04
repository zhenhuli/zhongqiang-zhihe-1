'use strict';

class CommandManager {
    constructor() {
        this.undoStack = [];
        this.redoStack = [];
        this.maxStackSize = 100;
    }
    execute(command) {
        if (!command.canExecute()) {
            return;
        }
        command.execute();
        this.undoStack.push(command);
        this.redoStack = [];
        if (this.undoStack.length > this.maxStackSize) {
            this.undoStack.shift();
        }
    }
    undo() {
        if (!this.canUndo()) {
            return;
        }
        const command = this.undoStack.pop();
        if (command) {
            command.undo();
            this.redoStack.push(command);
        }
    }
    redo() {
        if (!this.canRedo()) {
            return;
        }
        const command = this.redoStack.pop();
        if (command) {
            command.execute();
            this.undoStack.push(command);
        }
    }
    canUndo() {
        return this.undoStack.length > 0;
    }
    canRedo() {
        return this.redoStack.length > 0;
    }
    clear() {
        this.undoStack = [];
        this.redoStack = [];
    }
    getUndoCount() {
        return this.undoStack.length;
    }
    getRedoCount() {
        return this.redoStack.length;
    }
}

class SelectionManager {
    constructor(element) {
        this.editableElement = element;
    }
    saveSelection() {
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) {
            return null;
        }
        const range = selection.getRangeAt(0);
        if (!this.editableElement.contains(range.commonAncestorContainer)) {
            return null;
        }
        return {
            start: this.getCaretPosition(range.startContainer, range.startOffset),
            end: this.getCaretPosition(range.endContainer, range.endOffset),
            startContainer: range.startContainer,
            endContainer: range.endContainer,
            startOffset: range.startOffset,
            endOffset: range.endOffset
        };
    }
    restoreSelection(selectionRange) {
        if (!selectionRange) {
            return false;
        }
        const selection = window.getSelection();
        if (!selection) {
            return false;
        }
        try {
            const range = document.createRange();
            if (selectionRange.startContainer && selectionRange.endContainer) {
                range.setStart(selectionRange.startContainer, selectionRange.startOffset);
                range.setEnd(selectionRange.endContainer, selectionRange.endOffset);
            }
            else {
                const startPos = this.getNodeAtPosition(selectionRange.start);
                const endPos = this.getNodeAtPosition(selectionRange.end);
                if (startPos && endPos) {
                    range.setStart(startPos.node, startPos.offset);
                    range.setEnd(endPos.node, endPos.offset);
                }
            }
            selection.removeAllRanges();
            selection.addRange(range);
            return true;
        }
        catch {
            return false;
        }
    }
    getSelectedText() {
        const selection = window.getSelection();
        return selection ? selection.toString() : '';
    }
    hasSelection() {
        const selection = window.getSelection();
        return selection !== null && !selection.isCollapsed;
    }
    getCaretPosition(node, offset) {
        let position = 0;
        const walker = document.createTreeWalker(this.editableElement, NodeFilter.SHOW_TEXT, null);
        let currentNode;
        while ((currentNode = walker.nextNode())) {
            if (currentNode === node) {
                position += offset;
                break;
            }
            position += currentNode.length;
        }
        return position;
    }
    getNodeAtPosition(position) {
        let currentPosition = 0;
        const walker = document.createTreeWalker(this.editableElement, NodeFilter.SHOW_TEXT, null);
        let currentNode;
        while ((currentNode = walker.nextNode())) {
            const textNode = currentNode;
            const textLength = textNode.length;
            if (currentPosition + textLength >= position) {
                return {
                    node: textNode,
                    offset: position - currentPosition
                };
            }
            currentPosition += textLength;
        }
        return null;
    }
}

const DEFAULT_TOOLBAR_BUTTONS = [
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
class Toolbar {
    constructor(container, options = {}) {
        this.buttons = new Map();
        this.onButtonClick = options.onButtonClick;
        this.element = this.createToolbar();
        const buttons = options.buttons || DEFAULT_TOOLBAR_BUTTONS;
        this.renderButtons(buttons);
        if (options.show !== false) {
            container.insertBefore(this.element, container.firstChild);
        }
    }
    createToolbar() {
        const toolbar = document.createElement('div');
        toolbar.className = 'rte-toolbar';
        toolbar.setAttribute('role', 'toolbar');
        toolbar.setAttribute('aria-label', 'Rich Text Editor Toolbar');
        return toolbar;
    }
    renderButtons(buttons) {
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
    handleButtonClick(command) {
        if (this.onButtonClick) {
            this.onButtonClick(command);
        }
    }
    setActiveButton(name, active) {
        const button = this.buttons.get(name);
        if (button) {
            if (active) {
                button.classList.add('rte-toolbar-button-active');
            }
            else {
                button.classList.remove('rte-toolbar-button-active');
            }
        }
    }
    setButtonDisabled(name, disabled) {
        const button = this.buttons.get(name);
        if (button) {
            button.disabled = disabled;
        }
    }
    getElement() {
        return this.element;
    }
    destroy() {
        this.buttons.forEach((button) => {
            button.removeEventListener('click', () => { });
        });
        this.buttons.clear();
        this.element.remove();
    }
}

function isCommandSupported() {
    return typeof document.execCommand === 'function';
}
function safeExecCommand(command, value) {
    if (!isCommandSupported()) {
        return false;
    }
    try {
        return document.execCommand(command, false, value);
    }
    catch {
        return false;
    }
}
function safeQueryCommandState(command) {
    if (!isCommandSupported()) {
        return false;
    }
    try {
        return document.queryCommandState(command);
    }
    catch {
        return false;
    }
}
function safeQueryCommandValue(command) {
    if (!isCommandSupported()) {
        return '';
    }
    try {
        return document.queryCommandValue(command);
    }
    catch {
        return '';
    }
}

class BaseCommand {
    constructor(element, selectionManager) {
        this.savedSelection = null;
        this.previousContent = '';
        this.editableElement = element;
        this.selectionManager = selectionManager;
    }
    undo() {
        if (this.previousContent) {
            this.editableElement.innerHTML = this.previousContent;
            this.selectionManager.restoreSelection(this.savedSelection);
        }
    }
    canExecute() {
        return this.editableElement.contentEditable === 'true';
    }
    saveState() {
        this.previousContent = this.editableElement.innerHTML;
        this.savedSelection = this.selectionManager.saveSelection();
    }
    execCommand(command, value) {
        safeExecCommand(command, value);
    }
    queryCommandState(command) {
        return safeQueryCommandState(command);
    }
    queryCommandValue(command) {
        return safeQueryCommandValue(command);
    }
}

class BoldCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('bold');
    }
    isActive() {
        return this.queryCommandState('bold');
    }
}
class ItalicCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('italic');
    }
    isActive() {
        return this.queryCommandState('italic');
    }
}
class UnderlineCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('underline');
    }
    isActive() {
        return this.queryCommandState('underline');
    }
}
class StrikeThroughCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('strikeThrough');
    }
    isActive() {
        return this.queryCommandState('strikeThrough');
    }
}
class SubscriptCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('subscript');
    }
    isActive() {
        return this.queryCommandState('subscript');
    }
}
class SuperscriptCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('superscript');
    }
    isActive() {
        return this.queryCommandState('superscript');
    }
}

class OrderedListCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('insertOrderedList');
    }
    isActive() {
        return this.queryCommandState('insertOrderedList');
    }
}
class UnorderedListCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('insertUnorderedList');
    }
    isActive() {
        return this.queryCommandState('insertUnorderedList');
    }
}
class IndentCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('indent');
    }
    canExecute() {
        return super.canExecute() && this.hasSelection();
    }
    hasSelection() {
        const selection = window.getSelection();
        return selection !== null && !selection.isCollapsed;
    }
}
class OutdentCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('outdent');
    }
    canExecute() {
        return super.canExecute() && this.hasSelection();
    }
    hasSelection() {
        const selection = window.getSelection();
        return selection !== null && !selection.isCollapsed;
    }
}

class AlignLeftCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('justifyLeft');
    }
    isActive() {
        return this.queryCommandValue('justifyFull') === 'left';
    }
}
class AlignCenterCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('justifyCenter');
    }
    isActive() {
        return this.queryCommandValue('justifyFull') === 'center';
    }
}
class AlignRightCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('justifyRight');
    }
    isActive() {
        return this.queryCommandValue('justifyFull') === 'right';
    }
}
class AlignJustifyCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('justifyFull');
    }
    isActive() {
        return this.queryCommandValue('justifyFull') === 'full';
    }
}

class RichTextEditor {
    constructor(container, options = {}) {
        this.toolbar = null;
        this.isInitialized = false;
        this.isDestroyed = false;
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
    resolveContainer(container) {
        if (typeof container === 'string') {
            const element = document.querySelector(container);
            if (!element) {
                throw new Error(`Container element not found: ${container}`);
            }
            return element;
        }
        return container;
    }
    init() {
        if (this.isInitialized)
            return;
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
            buttons: this.options.toolbar?.buttons || DEFAULT_TOOLBAR_BUTTONS,
            show: this.options.toolbar?.show !== false,
            onButtonClick: this.handleToolbarClick.bind(this)
        });
        this.bindEvents();
        this.isInitialized = true;
        this.updatePlaceholderState();
        this.updateToolbarState();
    }
    bindEvents() {
        this.editableElement.addEventListener('input', this.boundOnInput);
        this.editableElement.addEventListener('focus', this.boundOnFocus);
        this.editableElement.addEventListener('blur', this.boundOnBlur);
        document.addEventListener('selectionchange', this.boundOnSelectionChange);
    }
    unbindEvents() {
        this.editableElement.removeEventListener('input', this.boundOnInput);
        this.editableElement.removeEventListener('focus', this.boundOnFocus);
        this.editableElement.removeEventListener('blur', this.boundOnBlur);
        document.removeEventListener('selectionchange', this.boundOnSelectionChange);
    }
    onInput() {
        this.updatePlaceholderState();
        this.updateToolbarState();
        if (this.options.onContentChange) {
            this.options.onContentChange(this.editableElement.innerHTML);
        }
    }
    onFocus() {
        this.container.classList.add('rte-focused');
        if (this.options.onFocus) {
            this.options.onFocus();
        }
    }
    onBlur() {
        this.container.classList.remove('rte-focused');
        if (this.options.onBlur) {
            this.options.onBlur();
        }
    }
    onSelectionChange() {
        if (this.isDestroyed)
            return;
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0)
            return;
        const range = selection.getRangeAt(0);
        if (this.container.contains(range.commonAncestorContainer)) {
            this.updateToolbarState();
        }
    }
    handleToolbarClick(command) {
        this.executeCommand(command);
    }
    updatePlaceholderState() {
        if (!this.options.placeholder)
            return;
        const content = this.editableElement.textContent?.trim() || '';
        if (content === '') {
            this.editableElement.classList.add('rte-empty');
        }
        else {
            this.editableElement.classList.remove('rte-empty');
        }
    }
    updateToolbarState() {
        if (!this.toolbar)
            return;
        this.toolbar.setButtonDisabled('undo', !this.commandManager.canUndo());
        this.toolbar.setButtonDisabled('redo', !this.commandManager.canRedo());
        const formatStates = {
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
    createCommand(commandName, _value) {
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
                    undo: () => { },
                    canExecute: () => this.commandManager.canUndo()
                };
            case 'redo':
                return {
                    execute: () => this.commandManager.redo(),
                    undo: () => { },
                    canExecute: () => this.commandManager.canRedo()
                };
            default:
                return null;
        }
    }
    executeCommand(commandName, value) {
        if (this.isDestroyed)
            return;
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
    getContent() {
        return this.editableElement.innerHTML;
    }
    getTextContent() {
        return this.editableElement.textContent || '';
    }
    setContent(content) {
        if (this.isDestroyed)
            return;
        this.editableElement.innerHTML = content;
        this.updatePlaceholderState();
        this.commandManager.clear();
        this.updateToolbarState();
        if (this.options.onContentChange) {
            this.options.onContentChange(content);
        }
    }
    focus() {
        if (this.isDestroyed)
            return;
        this.editableElement.focus();
    }
    blur() {
        if (this.isDestroyed)
            return;
        this.editableElement.blur();
    }
    clear() {
        if (this.isDestroyed)
            return;
        this.setContent('');
    }
    canUndo() {
        return this.commandManager.canUndo();
    }
    canRedo() {
        return this.commandManager.canRedo();
    }
    undo() {
        this.commandManager.undo();
        this.updateToolbarState();
        this.onInput();
    }
    redo() {
        this.commandManager.redo();
        this.updateToolbarState();
        this.onInput();
    }
    getEditableElement() {
        return this.editableElement;
    }
    getContainerElement() {
        return this.container;
    }
    getToolbar() {
        return this.toolbar;
    }
    destroy() {
        if (this.isDestroyed)
            return;
        this.unbindEvents();
        if (this.toolbar) {
            this.toolbar.destroy();
            this.toolbar = null;
        }
        this.commandManager.clear();
        this.outerContainer.innerHTML = '';
        this.isDestroyed = true;
    }
    isEditorDestroyed() {
        return this.isDestroyed;
    }
}

class FontSizeCommand extends BaseCommand {
    constructor(element, selectionManager, size) {
        super(element, selectionManager);
        this.size = size;
    }
    execute() {
        this.saveState();
        this.execCommand('fontSize', this.size);
    }
    getSize() {
        return this.queryCommandValue('fontSize');
    }
}
class FontColorCommand extends BaseCommand {
    constructor(element, selectionManager, color) {
        super(element, selectionManager);
        this.color = color;
    }
    execute() {
        this.saveState();
        this.execCommand('foreColor', this.color);
    }
    getColor() {
        return this.queryCommandValue('foreColor');
    }
}
class BackgroundColorCommand extends BaseCommand {
    constructor(element, selectionManager, color) {
        super(element, selectionManager);
        this.color = color;
    }
    execute() {
        this.saveState();
        this.execCommand('hiliteColor', this.color);
    }
    getColor() {
        return this.queryCommandValue('hiliteColor');
    }
}
class LinkCommand extends BaseCommand {
    constructor(element, selectionManager, url) {
        super(element, selectionManager);
        this.url = url;
    }
    execute() {
        this.saveState();
        if (this.url) {
            this.execCommand('createLink', this.url);
        }
        else {
            this.execCommand('unlink');
        }
    }
    canExecute() {
        return super.canExecute() && this.selectionManager.hasSelection();
    }
    getLinkHref() {
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0)
            return null;
        const range = selection.getRangeAt(0);
        let current = range.commonAncestorContainer;
        while (current && current !== this.editableElement) {
            if (current.nodeName.toLowerCase() === 'a') {
                return current.href;
            }
            current = current.parentNode;
        }
        return null;
    }
}
class UnlinkCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('unlink');
    }
    canExecute() {
        return super.canExecute() && this.hasLinkSelection();
    }
    hasLinkSelection() {
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0)
            return false;
        const range = selection.getRangeAt(0);
        let current = range.commonAncestorContainer;
        while (current && current !== this.editableElement) {
            if (current.nodeName.toLowerCase() === 'a') {
                return true;
            }
            current = current.parentNode;
        }
        return false;
    }
}
class RemoveFormatCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.execCommand('removeFormat');
    }
}
class ClearFormatCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        this.editableElement.innerHTML = '';
    }
}

exports.AlignCenterCommand = AlignCenterCommand;
exports.AlignJustifyCommand = AlignJustifyCommand;
exports.AlignLeftCommand = AlignLeftCommand;
exports.AlignRightCommand = AlignRightCommand;
exports.BackgroundColorCommand = BackgroundColorCommand;
exports.BaseCommand = BaseCommand;
exports.BoldCommand = BoldCommand;
exports.ClearFormatCommand = ClearFormatCommand;
exports.CommandManager = CommandManager;
exports.DEFAULT_TOOLBAR_BUTTONS = DEFAULT_TOOLBAR_BUTTONS;
exports.FontColorCommand = FontColorCommand;
exports.FontSizeCommand = FontSizeCommand;
exports.IndentCommand = IndentCommand;
exports.ItalicCommand = ItalicCommand;
exports.LinkCommand = LinkCommand;
exports.OrderedListCommand = OrderedListCommand;
exports.OutdentCommand = OutdentCommand;
exports.RemoveFormatCommand = RemoveFormatCommand;
exports.RichTextEditor = RichTextEditor;
exports.SelectionManager = SelectionManager;
exports.StrikeThroughCommand = StrikeThroughCommand;
exports.SubscriptCommand = SubscriptCommand;
exports.SuperscriptCommand = SuperscriptCommand;
exports.Toolbar = Toolbar;
exports.UnderlineCommand = UnderlineCommand;
exports.UnlinkCommand = UnlinkCommand;
exports.UnorderedListCommand = UnorderedListCommand;
//# sourceMappingURL=index.cjs.js.map
