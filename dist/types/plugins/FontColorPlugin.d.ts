import type { Plugin, RichTextEditorApi } from '../types';
interface FontColorPluginOptions {
    colors?: string[];
    buttonConfig?: {
        name?: string;
        icon?: string;
        title?: string;
    };
}
export declare class FontColorPlugin implements Plugin {
    name: string;
    version: string;
    description: string;
    private editor;
    private options;
    private pickerContainer;
    private isPickerOpen;
    private pickerId;
    constructor(options?: FontColorPluginOptions);
    install(editor: RichTextEditorApi): void;
    private bindEditorEvents;
    private handleDocumentClick;
    private toggleColorPicker;
    private openColorPicker;
    private closeColorPicker;
    private createColorPicker;
    private positionPicker;
    private applyColor;
    destroy(): void;
}
export declare const createFontColorPlugin: (options?: FontColorPluginOptions) => FontColorPlugin;
export default FontColorPlugin;
