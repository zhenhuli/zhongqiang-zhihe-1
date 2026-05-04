export interface EditorOptions {
    placeholder?: string;
    initialContent?: string;
    toolbar?: ToolbarConfig;
    onContentChange?: (content: string) => void;
    onFocus?: () => void;
    onBlur?: () => void;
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
