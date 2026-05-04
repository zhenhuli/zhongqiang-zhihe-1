import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Toolbar, DEFAULT_TOOLBAR_BUTTONS } from '../src/core/Toolbar';

describe('Toolbar', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('initialization', () => {
    it('should create toolbar element in container', () => {
      const toolbar = new Toolbar(container);

      expect(container.querySelector('.rte-toolbar')).not.toBeNull();
      toolbar.destroy();
    });

    it('should use default buttons when no buttons provided', () => {
      const toolbar = new Toolbar(container);
      const buttons = container.querySelectorAll('.rte-toolbar-button');

      expect(buttons.length).toBeGreaterThan(0);
      toolbar.destroy();
    });

    it('should not show toolbar when show option is false', () => {
      const toolbar = new Toolbar(container, { show: false });

      expect(container.querySelector('.rte-toolbar')).toBeNull();
      toolbar.destroy();
    });

    it('should create toolbar element with correct attributes', () => {
      const toolbar = new Toolbar(container);
      const toolbarElement = container.querySelector('.rte-toolbar');

      expect(toolbarElement?.getAttribute('role')).toBe('toolbar');
      expect(toolbarElement?.getAttribute('aria-label')).toBe(
        'Rich Text Editor Toolbar'
      );
      toolbar.destroy();
    });
  });

  describe('buttons', () => {
    it('should create buttons with correct attributes', () => {
      const customButtons = [
        { name: 'test-btn', command: 'test', icon: 'T', title: 'Test Button' }
      ];

      const toolbar = new Toolbar(container, { buttons: customButtons });
      const button = container.querySelector('.rte-toolbar-button') as HTMLButtonElement;

      expect(button).not.toBeNull();
      expect(button.type).toBe('button');
      expect(button.dataset.command).toBe('test');
      expect(button.dataset.name).toBe('test-btn');
      expect(button.title).toBe('Test Button');
      expect(button.getAttribute('aria-label')).toBe('Test Button');
      toolbar.destroy();
    });

    it('should create separators for separator commands', () => {
      const buttons = [
        { name: 'btn1', command: 'cmd1', icon: 'A', title: 'A' },
        { name: 'sep', command: 'separator', icon: '|', title: '' },
        { name: 'btn2', command: 'cmd2', icon: 'B', title: 'B' }
      ];

      const toolbar = new Toolbar(container, { buttons });
      const separators = container.querySelectorAll('.rte-toolbar-separator');
      const buttonsList = container.querySelectorAll('.rte-toolbar-button');

      expect(separators.length).toBe(1);
      expect(buttonsList.length).toBe(2);
      toolbar.destroy();
    });

    it('should call onClick handler when button clicked', () => {
      const onClick = vi.fn();
      const buttons = [
        { name: 'test', command: 'test-command', icon: 'T', title: 'Test' }
      ];

      const toolbar = new Toolbar(container, { buttons, onButtonClick: onClick });
      const button = container.querySelector('.rte-toolbar-button') as HTMLButtonElement;

      button.click();

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick).toHaveBeenCalledWith('test-command');
      toolbar.destroy();
    });
  });

  describe('setActiveButton', () => {
    it('should add active class to button', () => {
      const buttons = [
        { name: 'active-btn', command: 'active', icon: 'A', title: 'Active' }
      ];

      const toolbar = new Toolbar(container, { buttons });
      const button = container.querySelector('.rte-toolbar-button') as HTMLButtonElement;

      toolbar.setActiveButton('active-btn', true);
      expect(button.classList.contains('rte-toolbar-button-active')).toBe(true);

      toolbar.setActiveButton('active-btn', false);
      expect(button.classList.contains('rte-toolbar-button-active')).toBe(false);
      toolbar.destroy();
    });

    it('should do nothing for non-existent button', () => {
      const toolbar = new Toolbar(container);

      expect(() => {
        toolbar.setActiveButton('non-existent-button', true);
      }).not.toThrow();
      toolbar.destroy();
    });
  });

  describe('setButtonDisabled', () => {
    it('should set disabled state on button', () => {
      const buttons = [
        { name: 'disable-btn', command: 'disable', icon: 'D', title: 'Disable' }
      ];

      const toolbar = new Toolbar(container, { buttons });
      const button = container.querySelector('.rte-toolbar-button') as HTMLButtonElement;

      toolbar.setButtonDisabled('disable-btn', true);
      expect(button.disabled).toBe(true);

      toolbar.setButtonDisabled('disable-btn', false);
      expect(button.disabled).toBe(false);
      toolbar.destroy();
    });

    it('should do nothing for non-existent button', () => {
      const toolbar = new Toolbar(container);

      expect(() => {
        toolbar.setButtonDisabled('non-existent-button', true);
      }).not.toThrow();
      toolbar.destroy();
    });
  });

  describe('getElement', () => {
    it('should return the toolbar element', () => {
      const toolbar = new Toolbar(container);
      const element = toolbar.getElement();

      expect(element).not.toBeNull();
      expect(element.classList.contains('rte-toolbar')).toBe(true);
      toolbar.destroy();
    });
  });

  describe('destroy', () => {
    it('should remove toolbar from DOM', () => {
      const toolbar = new Toolbar(container);

      expect(container.querySelector('.rte-toolbar')).not.toBeNull();

      toolbar.destroy();

      expect(container.querySelector('.rte-toolbar')).toBeNull();
    });

    it('should not throw when destroyed multiple times', () => {
      const toolbar = new Toolbar(container);

      toolbar.destroy();

      expect(() => {
        toolbar.destroy();
      }).not.toThrow();
    });
  });

  describe('DEFAULT_TOOLBAR_BUTTONS', () => {
    it('should contain default buttons', () => {
      expect(Array.isArray(DEFAULT_TOOLBAR_BUTTONS)).toBe(true);
      expect(DEFAULT_TOOLBAR_BUTTONS.length).toBeGreaterThan(0);

      const button = DEFAULT_TOOLBAR_BUTTONS[0];
      expect(button.name).toBeDefined();
      expect(button.command).toBeDefined();
      expect(button.icon).toBeDefined();
      expect(button.title).toBeDefined();
    });
  });
});
