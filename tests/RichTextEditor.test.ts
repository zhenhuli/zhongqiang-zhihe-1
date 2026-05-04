import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { RichTextEditor } from '../src/core/RichTextEditor';

describe('RichTextEditor', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    container.id = 'test-editor-container';
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('initialization', () => {
    it('should create editor with HTMLElement container', () => {
      const editor = new RichTextEditor(container);

      expect(container.querySelector('.rte-container')).not.toBeNull();
      expect(container.querySelector('.rte-editable')).not.toBeNull();

      editor.destroy();
    });

    it('should create editor with string selector', () => {
      const editor = new RichTextEditor('#test-editor-container');

      expect(container.querySelector('.rte-container')).not.toBeNull();

      editor.destroy();
    });

    it('should throw error for non-existent selector', () => {
      expect(() => {
        new RichTextEditor('#non-existent-container');
      }).toThrow('Container element not found: #non-existent-container');
    });

    it('should set initial content when provided', () => {
      const initialContent = '<p>Hello World</p>';
      const editor = new RichTextEditor(container, {
        initialContent
      });

      expect(editor.getContent()).toBe(initialContent);

      editor.destroy();
    });

    it('should set placeholder when provided', () => {
      const placeholder = '请输入内容...';
      const editor = new RichTextEditor(container, {
        placeholder
      });

      const editable = container.querySelector('.rte-editable') as HTMLElement;
      expect(editable.getAttribute('data-placeholder')).toBe(placeholder);

      editor.destroy();
    });

    it('should create editor with editable attribute', () => {
      const editor = new RichTextEditor(container);
      const editable = container.querySelector('.rte-editable') as HTMLElement;

      expect(editable.contentEditable).toBe('true');
      expect(editable.getAttribute('role')).toBe('textbox');
      expect(editable.getAttribute('aria-multiline')).toBe('true');

      editor.destroy();
    });
  });

  describe('content management', () => {
    it('should get and set content', () => {
      const editor = new RichTextEditor(container);

      const newContent = '<h1>Title</h1><p>Content</p>';
      editor.setContent(newContent);

      expect(editor.getContent()).toBe(newContent);

      editor.destroy();
    });

    it('should get text content', () => {
      const editor = new RichTextEditor(container);
      editor.setContent('<p>Hello <strong>World</strong></p>');

      expect(editor.getTextContent()).toContain('Hello');
      expect(editor.getTextContent()).toContain('World');

      editor.destroy();
    });

    it('should clear content', () => {
      const editor = new RichTextEditor(container, {
        initialContent: '<p>Some content</p>'
      });

      editor.clear();

      expect(editor.getContent()).toBe('');

      editor.destroy();
    });
  });

  describe('focus and blur', () => {
    it('should focus the editor', () => {
      const editor = new RichTextEditor(container);
      const editable = container.querySelector('.rte-editable') as HTMLElement;

      editor.focus();

      expect(document.activeElement).toBe(editable);

      editor.destroy();
    });

    it('should blur the editor', () => {
      const editor = new RichTextEditor(container);

      editor.focus();
      editor.blur();

      expect(document.activeElement).not.toBe(
        container.querySelector('.rte-editable')
      );

      editor.destroy();
    });

    it('should call onFocus callback', () => {
      const onFocus = vi.fn();
      const editor = new RichTextEditor(container, { onFocus });

      editor.focus();

      expect(onFocus).toHaveBeenCalled();

      editor.destroy();
    });

    it('should call onBlur callback', () => {
      const onBlur = vi.fn();
      const editor = new RichTextEditor(container, { onBlur });

      editor.focus();
      editor.blur();

      expect(onBlur).toHaveBeenCalled();

      editor.destroy();
    });

    it('should add focused class when focused', () => {
      const editor = new RichTextEditor(container);
      const editorContainer = container.querySelector('.rte-container');

      editor.focus();

      expect(editorContainer?.classList.contains('rte-focused')).toBe(true);

      editor.destroy();
    });
  });

  describe('event callbacks', () => {
    it('should call onContentChange when content changes', () => {
      const onContentChange = vi.fn();
      const editor = new RichTextEditor(container, { onContentChange });

      editor.setContent('<p>New content</p>');

      expect(onContentChange).toHaveBeenCalled();

      editor.destroy();
    });
  });

  describe('undo/redo', () => {
    it('should start with empty undo/redo stacks', () => {
      const editor = new RichTextEditor(container);

      expect(editor.canUndo()).toBe(false);
      expect(editor.canRedo()).toBe(false);

      editor.destroy();
    });

    it('should clear command stacks when setting content', () => {
      const editor = new RichTextEditor(container);

      editor.setContent('<p>Content 1</p>');
      editor.setContent('<p>Content 2</p>');

      expect(editor.canUndo()).toBe(false);

      editor.destroy();
    });
  });

  describe('element access', () => {
    it('should return editable element', () => {
      const editor = new RichTextEditor(container);
      const editable = editor.getEditableElement();

      expect(editable).not.toBeNull();
      expect(editable.classList.contains('rte-editable')).toBe(true);

      editor.destroy();
    });

    it('should return container element', () => {
      const editor = new RichTextEditor(container);
      const editorContainer = editor.getContainerElement();

      expect(editorContainer).not.toBeNull();
      expect(editorContainer.classList.contains('rte-container')).toBe(true);

      editor.destroy();
    });

    it('should return toolbar', () => {
      const editor = new RichTextEditor(container);
      const toolbar = editor.getToolbar();

      expect(toolbar).not.toBeNull();

      editor.destroy();
    });
  });

  describe('destroy', () => {
    it('should mark editor as destroyed', () => {
      const editor = new RichTextEditor(container);

      expect(editor.isEditorDestroyed()).toBe(false);

      editor.destroy();

      expect(editor.isEditorDestroyed()).toBe(true);
    });

    it('should clear container content on destroy', () => {
      const editor = new RichTextEditor(container);

      expect(container.innerHTML).not.toBe('');

      editor.destroy();

      expect(container.innerHTML).toBe('');
    });

    it('should not throw when calling methods after destroy', () => {
      const editor = new RichTextEditor(container);
      editor.destroy();

      expect(() => {
        editor.getContent();
        editor.setContent('<p>test</p>');
        editor.getTextContent();
        editor.clear();
        editor.undo();
        editor.redo();
        editor.focus();
        editor.blur();
        editor.canUndo();
        editor.canRedo();
        editor.destroy();
      }).not.toThrow();
    });
  });

  describe('multiple editors', () => {
    it('should create multiple independent editors', () => {
      const container2 = document.createElement('div');
      container2.id = 'editor-container-2';
      document.body.appendChild(container2);

      const editor1 = new RichTextEditor(container, {
        initialContent: '<p>Editor 1</p>'
      });
      const editor2 = new RichTextEditor(container2, {
        initialContent: '<p>Editor 2</p>'
      });

      expect(editor1.getContent()).toBe('<p>Editor 1</p>');
      expect(editor2.getContent()).toBe('<p>Editor 2</p>');

      editor1.destroy();
      editor2.destroy();
    });
  });
});
