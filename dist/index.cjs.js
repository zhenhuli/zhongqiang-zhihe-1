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
    { name: 'paragraph', command: 'paragraph', icon: 'P', title: '段落' },
    { name: 'h1', command: 'h1', icon: 'H1', title: '标题 1' },
    { name: 'h2', command: 'h2', icon: 'H2', title: '标题 2' },
    { name: 'h3', command: 'h3', icon: 'H3', title: '标题 3' },
    { name: 'h4', command: 'h4', icon: 'H4', title: '标题 4' },
    { name: 'h5', command: 'h5', icon: 'H5', title: '标题 5' },
    { name: 'h6', command: 'h6', icon: 'H6', title: '标题 6' },
    { name: 'separator1', command: 'separator', icon: '|', title: '' },
    { name: 'bold', command: 'bold', icon: 'B', title: '加粗' },
    { name: 'italic', command: 'italic', icon: 'I', title: '斜体' },
    { name: 'underline', command: 'underline', icon: 'U', title: '下划线' },
    { name: 'strikeThrough', command: 'strikeThrough', icon: 'S', title: '删除线' },
    { name: 'separator2', command: 'separator', icon: '|', title: '' },
    { name: 'alignLeft', command: 'justifyLeft', icon: '≪', title: '左对齐' },
    { name: 'alignCenter', command: 'justifyCenter', icon: '≫', title: '居中' },
    { name: 'alignRight', command: 'justifyRight', icon: '≫', title: '右对齐' },
    { name: 'separator3', command: 'separator', icon: '|', title: '' },
    { name: 'orderedList', command: 'insertOrderedList', icon: '1.', title: '有序列表' },
    { name: 'unorderedList', command: 'insertUnorderedList', icon: '•', title: '无序列表' },
    { name: 'indent', command: 'indent', icon: '→', title: '增加缩进' },
    { name: 'outdent', command: 'outdent', icon: '←', title: '减少缩进' },
    { name: 'separator4', command: 'separator', icon: '|', title: '' },
    { name: 'blockquote', command: 'blockquote', icon: '"', title: '引用' },
    { name: 'code', command: 'code', icon: '</>', title: '代码块' },
    { name: 'horizontalRule', command: 'insertHorizontalRule', icon: '—', title: '水平线' },
    { name: 'removeFormat', command: 'removeFormat', icon: '✕', title: '清除格式' },
    { name: 'separator5', command: 'separator', icon: '|', title: '' },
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
    addButton(config) {
        if (config.command === 'separator') {
            const separator = document.createElement('span');
            separator.className = 'rte-toolbar-separator';
            this.element.appendChild(separator);
            return;
        }
        if (this.buttons.has(config.name)) {
            console.warn(`Button "${config.name}" already exists in toolbar`);
            return;
        }
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'rte-toolbar-button';
        button.dataset.command = config.command;
        button.dataset.name = config.name;
        button.setAttribute('title', config.title);
        button.setAttribute('aria-label', config.title);
        button.innerHTML = config.icon;
        button.addEventListener('click', () => {
            this.handleButtonClick(config.command);
        });
        this.element.appendChild(button);
        this.buttons.set(config.name, button);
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

class PluginManager {
    constructor(editorApi) {
        this.plugins = new Map();
        this.events = new Map();
        this.customCommands = new Map();
        this.editorApi = editorApi;
    }
    install(plugin) {
        if (this.plugins.has(plugin.name)) {
            console.warn(`Plugin "${plugin.name}" is already installed`);
            return;
        }
        this.plugins.set(plugin.name, plugin);
        plugin.install(this.editorApi);
    }
    uninstall(pluginName) {
        const plugin = this.plugins.get(pluginName);
        if (plugin) {
            if (plugin.destroy) {
                plugin.destroy();
            }
            this.plugins.delete(pluginName);
        }
    }
    getPlugins() {
        return Array.from(this.plugins.values());
    }
    getPlugin(name) {
        return this.plugins.get(name);
    }
    hasPlugin(name) {
        return this.plugins.has(name);
    }
    on(event, callback) {
        if (!this.events.has(event)) {
            this.events.set(event, new Set());
        }
        this.events.get(event)?.add(callback);
    }
    off(event, callback) {
        const callbacks = this.events.get(event);
        if (callbacks) {
            callbacks.delete(callback);
        }
    }
    emit(event, ...args) {
        const callbacks = this.events.get(event);
        if (callbacks) {
            callbacks.forEach((callback) => {
                try {
                    callback(...args);
                }
                catch (error) {
                    console.error(`Error in event handler for "${event}":`, error);
                }
            });
        }
    }
    addCommand(name, command) {
        this.customCommands.set(name, command);
    }
    getCommand(name) {
        return this.customCommands.get(name);
    }
    hasCommand(name) {
        return this.customCommands.has(name);
    }
    executeCustomCommand(name) {
        const command = this.customCommands.get(name);
        if (command && command.canExecute()) {
            command.execute();
            return true;
        }
        return false;
    }
    destroy() {
        this.plugins.forEach((plugin) => {
            if (plugin.destroy) {
                plugin.destroy();
            }
        });
        this.plugins.clear();
        this.events.clear();
        this.customCommands.clear();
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

class HeadingCommand extends BaseCommand {
    constructor(element, selectionManager, level) {
        super(element, selectionManager);
        this.level = level;
    }
    execute() {
        this.saveState();
        safeExecCommand('formatBlock', this.level);
    }
    isActive() {
        return safeQueryCommandValue('formatBlock') === this.level;
    }
    getLevel() {
        return this.level;
    }
}
class ParagraphCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        safeExecCommand('formatBlock', 'p');
    }
    isActive() {
        const format = safeQueryCommandValue('formatBlock');
        return format === 'p' || format === '' || format === 'div';
    }
}
class BlockquoteCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        safeExecCommand('formatBlock', 'blockquote');
    }
    isActive() {
        return safeQueryCommandValue('formatBlock') === 'blockquote';
    }
}
class CodeCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        safeExecCommand('formatBlock', 'pre');
    }
    isActive() {
        return safeQueryCommandValue('formatBlock') === 'pre';
    }
}
class HorizontalRuleCommand extends BaseCommand {
    constructor(element, selectionManager) {
        super(element, selectionManager);
    }
    execute() {
        this.saveState();
        safeExecCommand('insertHorizontalRule');
    }
}
class FormatBlockCommand extends BaseCommand {
    constructor(element, selectionManager, tag) {
        super(element, selectionManager);
        this.tag = tag;
    }
    execute() {
        this.saveState();
        safeExecCommand('formatBlock', this.tag);
    }
    isActive() {
        return safeQueryCommandValue('formatBlock') === this.tag;
    }
    getTag() {
        return this.tag;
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
        this.pluginManager = new PluginManager(this);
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
        if (this.options.plugins && this.options.plugins.length > 0) {
            this.options.plugins.forEach((plugin) => {
                this.installPlugin(plugin);
            });
        }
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
        const content = this.editableElement.innerHTML;
        this.pluginManager.emit('contentChange', content);
        if (this.options.onContentChange) {
            this.options.onContentChange(content);
        }
    }
    onFocus() {
        this.container.classList.add('rte-focused');
        this.pluginManager.emit('focus');
        if (this.options.onFocus) {
            this.options.onFocus();
        }
    }
    onBlur() {
        this.container.classList.remove('rte-focused');
        this.pluginManager.emit('blur');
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
            this.pluginManager.emit('selectionChange', this.selectionManager.saveSelection());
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
    createCommand(commandName, value) {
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
                return new HeadingCommand(this.editableElement, this.selectionManager, value || 'h1');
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
                return new FontColorCommand(this.editableElement, this.selectionManager, value || '#000000');
            case 'backgroundColor':
            case 'hiliteColor':
                return new BackgroundColorCommand(this.editableElement, this.selectionManager, value || '#ffff00');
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
                if (this.pluginManager.hasCommand(commandName)) {
                    return this.pluginManager.getCommand(commandName) || null;
                }
                return null;
        }
    }
    executeCommand(commandName, value) {
        if (this.isDestroyed)
            return;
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
        this.pluginManager.emit('contentChange', content);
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
    addToolbarButton(config) {
        if (this.toolbar) {
            this.toolbar.addButton(config);
        }
    }
    addCommand(name, command) {
        this.pluginManager.addCommand(name, command);
    }
    on(event, callback) {
        this.pluginManager.on(event, callback);
    }
    off(event, callback) {
        this.pluginManager.off(event, callback);
    }
    installPlugin(plugin) {
        this.pluginManager.install(plugin);
    }
    uninstallPlugin(pluginName) {
        this.pluginManager.uninstall(pluginName);
    }
    getPlugins() {
        return this.pluginManager.getPlugins();
    }
    getPlugin(name) {
        return this.pluginManager.getPlugin(name);
    }
    destroy() {
        if (this.isDestroyed)
            return;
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
    isEditorDestroyed() {
        return this.isDestroyed;
    }
}

const DEFAULT_COLORS = [
    '#000000', '#434343', '#666666', '#999999', '#b7b7b7', '#cccccc', '#d9d9d9', '#efefef',
    '#f33', '#f60', '#f90', '#fc0', '#3c0', '#0c9', '#09f', '#60f',
    '#f03', '#f30', '#f60', '#f90', '#3f0', '#0f9', '#06f', '#90f',
    '#faa', '#fca', '#ffa', '#ffc', '#cfc', '#cff', '#ccf', '#fcf'
];
const DEFAULT_BUTTON_CONFIG = {
    name: 'fontColor',
    command: 'openFontColorPicker',
    icon: 'A',
    title: '字体颜色'
};
class FontColorPlugin {
    constructor(options = {}) {
        this.name = 'FontColorPlugin';
        this.version = '1.0.0';
        this.description = 'Font color picker plugin for Rich Text Editor';
        this.editor = null;
        this.pickerContainer = null;
        this.isPickerOpen = false;
        this.options = options;
        this.pickerId = `font-color-picker-${Date.now()}`;
    }
    install(editor) {
        this.editor = editor;
        const buttonConfig = {
            name: this.options.buttonConfig?.name || DEFAULT_BUTTON_CONFIG.name,
            command: DEFAULT_BUTTON_CONFIG.command,
            icon: this.options.buttonConfig?.icon || DEFAULT_BUTTON_CONFIG.icon,
            title: this.options.buttonConfig?.title || DEFAULT_BUTTON_CONFIG.title
        };
        editor.addToolbarButton({
            name: 'separator-font-color',
            command: 'separator',
            icon: '|',
            title: ''
        });
        editor.addToolbarButton(buttonConfig);
        this.bindEditorEvents();
    }
    bindEditorEvents() {
        if (!this.editor)
            return;
        this.editor.addCommand('openFontColorPicker', {
            execute: () => this.toggleColorPicker(),
            undo: () => { },
            canExecute: () => true
        });
        this.editor.addCommand('applyFontColor', {
            execute: () => { },
            undo: () => { },
            canExecute: () => true
        });
        document.addEventListener('click', this.handleDocumentClick.bind(this));
    }
    handleDocumentClick(event) {
        if (!this.isPickerOpen || !this.pickerContainer)
            return;
        const target = event.target;
        if (!this.pickerContainer.contains(target) &&
            !target.closest('[data-name="fontColor"]')) {
            this.closeColorPicker();
        }
    }
    toggleColorPicker() {
        if (this.isPickerOpen) {
            this.closeColorPicker();
        }
        else {
            this.openColorPicker();
        }
    }
    openColorPicker() {
        if (!this.editor || this.isPickerOpen)
            return;
        const container = this.editor.getContainerElement();
        this.createColorPicker(container);
        this.isPickerOpen = true;
    }
    closeColorPicker() {
        if (this.pickerContainer) {
            this.pickerContainer.remove();
            this.pickerContainer = null;
        }
        this.isPickerOpen = false;
    }
    createColorPicker(container) {
        const colors = this.options.colors || DEFAULT_COLORS;
        this.pickerContainer = document.createElement('div');
        this.pickerContainer.id = this.pickerId;
        this.pickerContainer.className = 'rte-font-color-picker';
        const title = document.createElement('div');
        title.className = 'rte-font-color-picker-title';
        title.textContent = '选择字体颜色';
        this.pickerContainer.appendChild(title);
        const colorsGrid = document.createElement('div');
        colorsGrid.className = 'rte-font-color-picker-grid';
        colors.forEach((color) => {
            const colorBtn = document.createElement('button');
            colorBtn.type = 'button';
            colorBtn.className = 'rte-font-color-picker-btn';
            colorBtn.style.backgroundColor = color;
            colorBtn.title = color;
            colorBtn.dataset.color = color;
            colorBtn.addEventListener('click', () => {
                this.applyColor(color);
            });
            colorsGrid.appendChild(colorBtn);
        });
        this.pickerContainer.appendChild(colorsGrid);
        const customRow = document.createElement('div');
        customRow.className = 'rte-font-color-picker-custom';
        const customInput = document.createElement('input');
        customInput.type = 'color';
        customInput.className = 'rte-font-color-picker-input';
        customInput.value = '#000000';
        customInput.addEventListener('change', (e) => {
            const target = e.target;
            this.applyColor(target.value);
        });
        customRow.appendChild(customInput);
        this.pickerContainer.appendChild(customRow);
        container.appendChild(this.pickerContainer);
        this.positionPicker();
    }
    positionPicker() {
        if (!this.pickerContainer || !this.editor)
            return;
        const button = this.editor.getContainerElement().querySelector('[data-name="fontColor"]');
        if (button) {
            const rect = button.getBoundingClientRect();
            const containerRect = this.editor.getContainerElement().getBoundingClientRect();
            this.pickerContainer.style.position = 'absolute';
            this.pickerContainer.style.top = `${rect.bottom - containerRect.top + 5}px`;
            this.pickerContainer.style.left = `${rect.left - containerRect.left}px`;
            this.pickerContainer.style.zIndex = '1000';
        }
    }
    applyColor(color) {
        if (!this.editor)
            return;
        this.editor.executeCommand('fontColor', color);
        this.editor.focus();
        this.closeColorPicker();
    }
    destroy() {
        document.removeEventListener('click', this.handleDocumentClick.bind(this));
        this.closeColorPicker();
        this.editor = null;
    }
}
const createFontColorPlugin = (options) => {
    return new FontColorPlugin(options);
};

exports.AlignCenterCommand = AlignCenterCommand;
exports.AlignJustifyCommand = AlignJustifyCommand;
exports.AlignLeftCommand = AlignLeftCommand;
exports.AlignRightCommand = AlignRightCommand;
exports.BackgroundColorCommand = BackgroundColorCommand;
exports.BaseCommand = BaseCommand;
exports.BlockquoteCommand = BlockquoteCommand;
exports.BoldCommand = BoldCommand;
exports.ClearFormatCommand = ClearFormatCommand;
exports.CodeCommand = CodeCommand;
exports.CommandManager = CommandManager;
exports.DEFAULT_TOOLBAR_BUTTONS = DEFAULT_TOOLBAR_BUTTONS;
exports.FontColorCommand = FontColorCommand;
exports.FontColorPlugin = FontColorPlugin;
exports.FontSizeCommand = FontSizeCommand;
exports.FormatBlockCommand = FormatBlockCommand;
exports.HeadingCommand = HeadingCommand;
exports.HorizontalRuleCommand = HorizontalRuleCommand;
exports.IndentCommand = IndentCommand;
exports.ItalicCommand = ItalicCommand;
exports.LinkCommand = LinkCommand;
exports.OrderedListCommand = OrderedListCommand;
exports.OutdentCommand = OutdentCommand;
exports.ParagraphCommand = ParagraphCommand;
exports.PluginManager = PluginManager;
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
exports.createFontColorPlugin = createFontColorPlugin;
//# sourceMappingURL=index.cjs.js.map
