import type { Command, SelectionRange } from '../types';
import type { SelectionManager } from '../core/SelectionManager';
export declare abstract class BaseCommand implements Command {
    protected editableElement: HTMLElement;
    protected selectionManager: SelectionManager;
    protected savedSelection: SelectionRange | null;
    protected previousContent: string;
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    abstract execute(): void;
    undo(): void;
    canExecute(): boolean;
    protected saveState(): void;
    protected execCommand(command: string, value?: string): void;
    protected queryCommandState(command: string): boolean;
    protected queryCommandValue(command: string): string;
}
