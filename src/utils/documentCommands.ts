export function isCommandSupported(): boolean {
  return typeof document.execCommand === 'function';
}

export function safeExecCommand(command: string, value?: string): boolean {
  if (!isCommandSupported()) {
    return false;
  }
  try {
    return document.execCommand(command, false, value);
  } catch {
    return false;
  }
}

export function safeQueryCommandState(command: string): boolean {
  if (!isCommandSupported()) {
    return false;
  }
  try {
    return document.queryCommandState(command);
  } catch {
    return false;
  }
}

export function safeQueryCommandValue(command: string): string {
  if (!isCommandSupported()) {
    return '';
  }
  try {
    return document.queryCommandValue(command);
  } catch {
    return '';
  }
}
