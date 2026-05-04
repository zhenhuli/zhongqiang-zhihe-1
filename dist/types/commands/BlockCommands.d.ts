import { BaseCommand } from './BaseCommand';
import type { SelectionManager } from '../core/SelectionManager';
export declare class HeadingCommand extends BaseCommand {
    private level;
    constructor(element: HTMLElement, selectionManager: SelectionManager, level: string);
    execute(): void;
    isActive(): boolean;
    getLevel(): string;
}
export declare class ParagraphCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
export declare class BlockquoteCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
export declare class CodeCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
    isActive(): boolean;
}
export declare class HorizontalRuleCommand extends BaseCommand {
    constructor(element: HTMLElement, selectionManager: SelectionManager);
    execute(): void;
}
export declare class FormatBlockCommand extends BaseCommand {
    private tag;
    constructor(element: HTMLElement, selectionManager: SelectionManager, tag: string);
    execute(): void;
    isActive(): boolean;
    getTag(): string;
}
