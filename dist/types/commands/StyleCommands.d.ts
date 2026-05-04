import { BaseCommand } from './BaseCommand';
import type { SelectionManager } from '../core/SelectionManager';
export declare class FontSizeCommand extends BaseCommand {
    private size;
    constructor(element: HTMLElement, selectionManager: SelectionManager, size: string);
    execute(): void;
    getSize(): string;
}
export declare class FontColorCommand extends BaseCommand {
    private color;
    constructor(element: HTMLElement, selectionManager: SelectionManager, color: string);
    execute(): void;
    getColor(): string;
}
export declare class BackgroundColorCommand extends BaseCommand {
    private color;
    constructor(element: HTMLElement, selectionManager: SelectionManager, color: string);
    execute(): void;
    getColor(): string;
}
export declare class LinkCommand extends BaseCommand {
    private url;
    constructor(element: HTMLElement, selectionManager: SelectionManager, url: string);
    execute(): void;
    canExecute(): boolean;
    getLinkHref(): string | null;
}
export declare class UnlinkCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    canExecute(): boolean;
    private hasLinkSelection;
}
export declare class RemoveFormatCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
}
export declare class ClearFormatCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
}
