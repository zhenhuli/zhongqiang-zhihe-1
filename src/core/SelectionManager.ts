import type { SelectionRange } from '../types';

export class SelectionManager {
  private editableElement: HTMLElement;

  constructor(element: HTMLElement) {
    this.editableElement = element;
  }

  saveSelection(): SelectionRange | null {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      return null;
    }

    const range = selection.getRangeAt(0);
    if (!this.editableElement.contains(range.commonAncestorContainer)) {
      return null;
    }

    return {
      start: this.getCaretPosition(range.startContainer, range.startOffset),
      end: this.getCaretPosition(range.endContainer, range.endOffset),
      startContainer: range.startContainer,
      endContainer: range.endContainer,
      startOffset: range.startOffset,
      endOffset: range.endOffset
    };
  }

  restoreSelection(selectionRange: SelectionRange | null): boolean {
    if (!selectionRange) {
      return false;
    }

    const selection = window.getSelection();
    if (!selection) {
      return false;
    }

    try {
      const range = document.createRange();

      if (selectionRange.startContainer && selectionRange.endContainer) {
        range.setStart(selectionRange.startContainer, selectionRange.startOffset);
        range.setEnd(selectionRange.endContainer, selectionRange.endOffset);
      } else {
        const startPos = this.getNodeAtPosition(selectionRange.start);
        const endPos = this.getNodeAtPosition(selectionRange.end);

        if (startPos && endPos) {
          range.setStart(startPos.node, startPos.offset);
          range.setEnd(endPos.node, endPos.offset);
        }
      }

      selection.removeAllRanges();
      selection.addRange(range);
      return true;
    } catch {
      return false;
    }
  }

  getSelectedText(): string {
    const selection = window.getSelection();
    return selection ? selection.toString() : '';
  }

  hasSelection(): boolean {
    const selection = window.getSelection();
    return selection !== null && !selection.isCollapsed;
  }

  private getCaretPosition(node: Node, offset: number): number {
    let position = 0;
    const walker = document.createTreeWalker(
      this.editableElement,
      NodeFilter.SHOW_TEXT,
      null
    );

    let currentNode: Node | null;
    while ((currentNode = walker.nextNode())) {
      if (currentNode === node) {
        position += offset;
        break;
      }
      position += (currentNode as Text).length;
    }

    return position;
  }

  private getNodeAtPosition(position: number): { node: Node; offset: number } | null {
    let currentPosition = 0;
    const walker = document.createTreeWalker(
      this.editableElement,
      NodeFilter.SHOW_TEXT,
      null
    );

    let currentNode: Node | null;
    while ((currentNode = walker.nextNode())) {
      const textNode = currentNode as Text;
      const textLength = textNode.length;

      if (currentPosition + textLength >= position) {
        return {
          node: textNode,
          offset: position - currentPosition
        };
      }

      currentPosition += textLength;
    }

    return null;
  }
}
