/**
 * @jest-environment jsdom
 */

import { initUI } from '../ui.js';

describe('initUI', () => {
  let mockLocalStorage;

  beforeEach(() => {
    mockLocalStorage = {
      getItem: jest.fn(),
      setItem: jest.fn()
    };
    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage,
      writable: true,
      configurable: true
    });

    document.body.innerHTML = `
      <div id="settings-icon"></div>
      <div id="settings-panel">
        <input type="checkbox" id="dark-mode-toggle" />
      </div>
    `;
  });

  test('initializes without errors', () => {
    expect(() => initUI()).not.toThrow();
  });

  test('loads dark mode preference from localStorage', () => {
    mockLocalStorage.getItem.mockReturnValue('true');
    initUI();
    expect(mockLocalStorage.getItem).toHaveBeenCalledWith('darkMode');
  });

  test('applies dark mode when preference is true', () => {
    mockLocalStorage.getItem.mockReturnValue('true');
    initUI();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.getElementById('dark-mode-toggle').checked).toBe(true);
  });

  test('does not apply dark mode when preference is false', () => {
    mockLocalStorage.getItem.mockReturnValue('false');
    initUI();
    expect(document.documentElement.getAttribute('data-theme')).toBe('');
    expect(document.getElementById('dark-mode-toggle').checked).toBe(false);
  });

  test('toggles settings panel on icon click', () => {
    initUI();
    const settingsIcon = document.getElementById('settings-icon');
    const settingsPanel = document.getElementById('settings-panel');

    settingsIcon.click();
    expect(settingsPanel.classList.contains('visible')).toBe(true);

    settingsIcon.click();
    expect(settingsPanel.classList.contains('visible')).toBe(false);
  });

  test('closes settings panel when clicking outside', () => {
    initUI();
    const settingsIcon = document.getElementById('settings-icon');
    const settingsPanel = document.getElementById('settings-panel');

    settingsIcon.click();
    expect(settingsPanel.classList.contains('visible')).toBe(true);

    const clickEvent = new Event('click');
    Object.defineProperty(clickEvent, 'target', {
      value: document.body,
      writable: false
    });
    document.dispatchEvent(clickEvent);
    expect(settingsPanel.classList.contains('visible')).toBe(false);
  });

  test('saves dark mode preference when toggled', () => {
    initUI();
    const toggle = document.getElementById('dark-mode-toggle');

    toggle.checked = true;
    toggle.dispatchEvent(new Event('change'));

    expect(mockLocalStorage.setItem).toHaveBeenCalledWith('darkMode', true);
  });

  test('updates theme attribute when dark mode toggled', () => {
    initUI();
    const toggle = document.getElementById('dark-mode-toggle');

    toggle.checked = true;
    toggle.dispatchEvent(new Event('change'));

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    toggle.checked = false;
    toggle.dispatchEvent(new Event('change'));

    expect(document.documentElement.getAttribute('data-theme')).toBe('');
  });
});
