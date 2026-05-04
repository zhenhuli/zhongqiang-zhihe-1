export { RichTextEditor } from './core/RichTextEditor';
export { CommandManager } from './core/CommandManager';
export { SelectionManager } from './core/SelectionManager';
export { Toolbar, DEFAULT_TOOLBAR_BUTTONS } from './core/Toolbar';
export { PluginManager } from './core/PluginManager';

export { BaseCommand } from './commands/BaseCommand';
export {
  BoldCommand,
  ItalicCommand,
  UnderlineCommand,
  StrikeThroughCommand,
  SubscriptCommand,
  SuperscriptCommand
} from './commands/FormatCommands';
export {
  OrderedListCommand,
  UnorderedListCommand,
  IndentCommand,
  OutdentCommand
} from './commands/ListCommands';
export {
  AlignLeftCommand,
  AlignCenterCommand,
  AlignRightCommand,
  AlignJustifyCommand
} from './commands/AlignCommands';
export {
  HeadingCommand,
  ParagraphCommand,
  BlockquoteCommand,
  CodeCommand,
  HorizontalRuleCommand,
  FormatBlockCommand
} from './commands/BlockCommands';
export {
  FontSizeCommand,
  FontColorCommand,
  BackgroundColorCommand,
  LinkCommand,
  UnlinkCommand,
  RemoveFormatCommand,
  ClearFormatCommand
} from './commands/StyleCommands';

export {
  FontColorPlugin,
  createFontColorPlugin
} from './plugins/FontColorPlugin';

export type {
  EditorOptions,
  ToolbarConfig,
  ToolbarButton,
  Command,
  EditorState,
  SelectionRange,
  ToolbarButtonConfig,
  Plugin,
  RichTextEditorApi,
  PluginEvent
} from './types';

import './styles/index.css';
