import type { ToolbarButtonConfig } from '../types';
export type ToolbarButtonClickHandler = (command: string) => void;
export interface ToolbarOptions {
    buttons?: ToolbarButtonConfig[];
    show?: boolean;
    onButtonClick?: ToolbarButtonClickHandler;
}
export declare const DEFAULT_TOOLBAR_BUTTONS: ToolbarButtonConfig[];
export declare class Toolbar {
    private element;
    private buttons;
    private onButtonClick;
    constructor(container: HTMLElement, options?: ToolbarOptions);
    private createToolbar;
    private renderButtons;
    private handleButtonClick;
    setActiveButton(name: string, active: boolean): void;
    setButtonDisabled(name: string, disabled: boolean): void;
    addButton(config: ToolbarButtonConfig): void;
    getElement(): HTMLElement;
    destroy(): void;
}
