import type { Plugin, Command, PluginEvent } from '../types';
import type { RichTextEditorApi } from '../types';

type EventCallback = (...args: unknown[]) => void;

export class PluginManager {
  private plugins: Map<string, Plugin> = new Map();
  private events: Map<string, Set<EventCallback>> = new Map();
  private customCommands: Map<string, Command> = new Map();
  private editorApi: RichTextEditorApi;

  constructor(editorApi: RichTextEditorApi) {
    this.editorApi = editorApi;
  }

  install(plugin: Plugin): void {
    if (this.plugins.has(plugin.name)) {
      console.warn(`Plugin "${plugin.name}" is already installed`);
      return;
    }

    this.plugins.set(plugin.name, plugin);
    plugin.install(this.editorApi);
  }

  uninstall(pluginName: string): void {
    const plugin = this.plugins.get(pluginName);
    if (plugin) {
      if (plugin.destroy) {
        plugin.destroy();
      }
      this.plugins.delete(pluginName);
    }
  }

  getPlugins(): Plugin[] {
    return Array.from(this.plugins.values());
  }

  getPlugin(name: string): Plugin | undefined {
    return this.plugins.get(name);
  }

  hasPlugin(name: string): boolean {
    return this.plugins.has(name);
  }

  on(event: PluginEvent, callback: EventCallback): void {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }
    this.events.get(event)?.add(callback);
  }

  off(event: PluginEvent, callback: EventCallback): void {
    const callbacks = this.events.get(event);
    if (callbacks) {
      callbacks.delete(callback);
    }
  }

  emit(event: PluginEvent, ...args: unknown[]): void {
    const callbacks = this.events.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          callback(...args);
        } catch (error) {
          console.error(`Error in event handler for "${event}":`, error);
        }
      });
    }
  }

  addCommand(name: string, command: Command): void {
    this.customCommands.set(name, command);
  }

  getCommand(name: string): Command | undefined {
    return this.customCommands.get(name);
  }

  hasCommand(name: string): boolean {
    return this.customCommands.has(name);
  }

  executeCustomCommand(name: string): boolean {
    const command = this.customCommands.get(name);
    if (command && command.canExecute()) {
      command.execute();
      return true;
    }
    return false;
  }

  destroy(): void {
    this.plugins.forEach((plugin) => {
      if (plugin.destroy) {
        plugin.destroy();
      }
    });
    this.plugins.clear();
    this.events.clear();
    this.customCommands.clear();
  }
}
