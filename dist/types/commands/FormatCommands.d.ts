import { BaseCommand } from './BaseCommand';
import type { SelectionManager } from '../core/SelectionManager';
export declare class BoldCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
export declare class ItalicCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
export declare class UnderlineCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
export declare class StrikeThroughCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
export declare class SubscriptCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
export declare class SuperscriptCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
