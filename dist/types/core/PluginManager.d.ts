import type { Plugin, Command, PluginEvent } from '../types';
import type { RichTextEditorApi } from '../types';
type EventCallback = (...args: unknown[]) => void;
export declare class PluginManager {
    private plugins;
    private events;
    private customCommands;
    private editorApi;
    constructor(editorApi: RichTextEditorApi);
    install(plugin: Plugin): void;
    uninstall(pluginName: string): void;
    getPlugins(): Plugin[];
    getPlugin(name: string): Plugin | undefined;
    hasPlugin(name: string): boolean;
    on(event: PluginEvent, callback: EventCallback): void;
    off(event: PluginEvent, callback: EventCallback): void;
    emit(event: PluginEvent, ...args: unknown[]): void;
    addCommand(name: string, command: Command): void;
    getCommand(name: string): Command | undefined;
    hasCommand(name: string): boolean;
    executeCustomCommand(name: string): boolean;
    destroy(): void;
}
export {};
