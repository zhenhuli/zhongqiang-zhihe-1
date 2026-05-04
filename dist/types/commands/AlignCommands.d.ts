import { BaseCommand } from './BaseCommand';
import type { SelectionManager } from '../core/SelectionManager';
export declare class AlignLeftCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
export declare class AlignCenterCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
export declare class AlignRightCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
export declare class AlignJustifyCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
