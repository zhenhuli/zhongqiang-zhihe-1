import type { SelectionRange } from '../types';
export declare class SelectionManager {
    private editableElement;
    constructor(element: HTMLElement);
    saveSelection(): SelectionRange | null;
    restoreSelection(selectionRange: SelectionRange | null): boolean;
    getSelectedText(): string;
    hasSelection(): boolean;
    private getCaretPosition;
    private getNodeAtPosition;
}
