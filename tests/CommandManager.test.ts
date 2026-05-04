import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CommandManager } from '../src/core/CommandManager';
import type { Command } from '../src/types';

describe('CommandManager', () => {
  let commandManager: CommandManager;

  beforeEach(() => {
    commandManager = new CommandManager();
  });

  describe('initial state', () => {
    it('should start with empty stacks', () => {
      expect(commandManager.canUndo()).toBe(false);
      expect(commandManager.canRedo()).toBe(false);
      expect(commandManager.getUndoCount()).toBe(0);
      expect(commandManager.getRedoCount()).toBe(0);
    });
  });

  describe('execute command', () => {
    it('should execute a command and add to undo stack', () => {
      const mockCommand: Command = {
        execute: vi.fn(),
        undo: vi.fn(),
        canExecute: vi.fn().mockReturnValue(true)
      };

      commandManager.execute(mockCommand);

      expect(mockCommand.execute).toHaveBeenCalledTimes(1);
      expect(commandManager.canUndo()).toBe(true);
      expect(commandManager.getUndoCount()).toBe(1);
    });

    it('should not execute a command that cannot execute', () => {
      const mockCommand: Command = {
        execute: vi.fn(),
        undo: vi.fn(),
        canExecute: vi.fn().mockReturnValue(false)
      };

      commandManager.execute(mockCommand);

      expect(mockCommand.execute).not.toHaveBeenCalled();
      expect(commandManager.canUndo()).toBe(false);
    });

    it('should clear redo stack when executing a new command', () => {
      const command1: Command = {
        execute: vi.fn(),
        undo: vi.fn(),
        canExecute: vi.fn().mockReturnValue(true)
      };

      const command2: Command = {
        execute: vi.fn(),
        undo: vi.fn(),
        canExecute: vi.fn().mockReturnValue(true)
      };

      commandManager.execute(command1);
      commandManager.undo();

      expect(commandManager.canRedo()).toBe(true);

      commandManager.execute(command2);

      expect(commandManager.canRedo()).toBe(false);
      expect(commandManager.getRedoCount()).toBe(0);
    });
  });

  describe('undo', () => {
    it('should undo the last executed command', () => {
      const mockCommand: Command = {
        execute: vi.fn(),
        undo: vi.fn(),
        canExecute: vi.fn().mockReturnValue(true)
      };

      commandManager.execute(mockCommand);
      commandManager.undo();

      expect(mockCommand.undo).toHaveBeenCalledTimes(1);
      expect(commandManager.canRedo()).toBe(true);
    });

    it('should do nothing when undo stack is empty', () => {
      const mockCommand: Command = {
        execute: vi.fn(),
        undo: vi.fn(),
        canExecute: vi.fn().mockReturnValue(true)
      };

      commandManager.undo();

      expect(mockCommand.undo).not.toHaveBeenCalled();
    });
  });

  describe('redo', () => {
    it('should redo the last undone command', () => {
      const mockCommand: Command = {
        execute: vi.fn(),
        undo: vi.fn(),
        canExecute: vi.fn().mockReturnValue(true)
      };

      commandManager.execute(mockCommand);
      commandManager.undo();

      expect(mockCommand.execute).toHaveBeenCalledTimes(1);

      commandManager.redo();

      expect(mockCommand.execute).toHaveBeenCalledTimes(2);
      expect(commandManager.canUndo()).toBe(true);
    });

    it('should do nothing when redo stack is empty', () => {
      const mockCommand: Command = {
        execute: vi.fn(),
        undo: vi.fn(),
        canExecute: vi.fn().mockReturnValue(true)
      };

      commandManager.redo();

      expect(mockCommand.execute).not.toHaveBeenCalled();
    });
  });

  describe('clear', () => {
    it('should clear both undo and redo stacks', () => {
      const command1: Command = {
        execute: vi.fn(),
        undo: vi.fn(),
        canExecute: vi.fn().mockReturnValue(true)
      };

      const command2: Command = {
        execute: vi.fn(),
        undo: vi.fn(),
        canExecute: vi.fn().mockReturnValue(true)
      };

      commandManager.execute(command1);
      commandManager.execute(command2);
      commandManager.undo();

      expect(commandManager.canUndo()).toBe(true);
      expect(commandManager.canRedo()).toBe(true);

      commandManager.clear();

      expect(commandManager.canUndo()).toBe(false);
      expect(commandManager.canRedo()).toBe(false);
      expect(commandManager.getUndoCount()).toBe(0);
      expect(commandManager.getRedoCount()).toBe(0);
    });
  });

  describe('stack limits', () => {
    it('should respect max stack size', () => {
      const maxStackSize = 100;

      for (let i = 0; i < maxStackSize + 10; i++) {
        const command: Command = {
          execute: vi.fn(),
          undo: vi.fn(),
          canExecute: vi.fn().mockReturnValue(true)
        };
        commandManager.execute(command);
      }

      expect(commandManager.getUndoCount()).toBeLessThanOrEqual(maxStackSize);
    });
  });
});
