import { BaseCommand } from './BaseCommand';
import type { SelectionManager } from '../core/SelectionManager';
export declare class OrderedListCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
export declare class UnorderedListCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
export declare class IndentCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    canExecute(): boolean;
    private hasSelection;
}
export declare class OutdentCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    canExecute(): boolean;
    private hasSelection;
}
