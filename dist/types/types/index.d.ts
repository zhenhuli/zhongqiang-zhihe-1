export interface EditorOptions {
    placeholder?: string;
    initialContent?: string;
    toolbar?: ToolbarConfig;
    onContentChange?: (content: string) => void;
    onFocus?: () => void;
    onBlur?: () => void;
    plugins?: Plugin[];
}
export interface ToolbarConfig {
    buttons?: ToolbarButton[];
    show?: boolean;
}
export interface ToolbarButton {
    name: string;
    icon?: string;
    label?: string;
    command: string;
}
export interface Command {
    execute(): void;
    undo(): void;
    canExecute(): boolean;
}
export interface EditorState {
    content: string;
    selection: SelectionRange | null;
}
export interface SelectionRange {
    start: number;
    end: number;
    startContainer: Node | null;
    endContainer: Node | null;
    startOffset: number;
    endOffset: number;
}
export interface ToolbarButtonConfig {
    name: string;
    command: string;
    icon: string;
    title: string;
}
export interface Plugin {
    name: string;
    version: string;
    description?: string;
    install(editor: RichTextEditorApi): void;
    destroy?(): void;
}
export interface RichTextEditorApi {
    getContent(): string;
    setContent(content: string): void;
    getTextContent(): string;
    focus(): void;
    blur(): void;
    clear(): void;
    executeCommand(command: string, value?: string): void;
    getEditableElement(): HTMLElement;
    getContainerElement(): HTMLElement;
    addToolbarButton(config: ToolbarButtonConfig): void;
    addCommand(name: string, command: Command): void;
    on(event: string, callback: (...args: unknown[]) => void): void;
    off(event: string, callback: (...args: unknown[]) => void): void;
}
export type PluginEvent = 'contentChange' | 'focus' | 'blur' | 'selectionChange' | 'beforeCommand' | 'afterCommand';
