import type { Command } from '../types';
export declare class CommandManager {
    private undoStack;
    private redoStack;
    private maxStackSize;
    execute(command: Command): void;
    undo(): void;
    redo(): void;
    canUndo(): boolean;
    canRedo(): boolean;
    clear(): void;
    getUndoCount(): number;
    getRedoCount(): number;
}
