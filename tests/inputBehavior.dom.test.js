// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let container;
let root;

function setInputValue(input, value) {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  ).set;

  act(() => {
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

beforeEach(() => {
  window.localStorage.clear();
  Element.prototype.scrollIntoView = () => {};

  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);

  act(() => {
    root.render(createElement(App));
  });
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
});

describe('input behavior', () => {
  it('starts helper number inputs blank', () => {
    const helperNumber = container.querySelector(
      '[data-nav-section="helpers"][data-row-type="main"] input[aria-label^="Number of helpers"]',
    );

    expect(helperNumber.value).toBe('');
    expect(helperNumber.placeholder).toBe('0');
  });

  it('starts helper name and description inputs blank', () => {
    const helperRow = container.querySelector(
      'tr[data-nav-section="helpers"][data-row-type="main"]',
    );
    const [nameInput, descriptionInput] =
      helperRow.querySelectorAll('input[data-nav]');

    expect(nameInput.value).toBe('');
    expect(nameInput.placeholder).toBe('Name');
    expect(descriptionInput.value).toBe('');
    expect(descriptionInput.placeholder).toBe('Description');
  });

  it('adds and removes description lines inside one helper row', () => {
    const helperRow = container.querySelector(
      'tr[data-nav-section="helpers"][data-row-type="main"]',
    );
    const descriptionInputs = () =>
      helperRow.querySelectorAll('.description-line input[data-nav]');

    expect(descriptionInputs()).toHaveLength(1);

    const addButton = helperRow.querySelector(
      'button[aria-label="Add a description to helper 1"]',
    );

    act(() => {
      addButton.click();
    });

    expect(descriptionInputs()).toHaveLength(2);

    setInputValue(descriptionInputs()[1], 'Route B');

    expect(descriptionInputs()[1].value).toBe('Route B');

    const removeButton = helperRow.querySelector(
      'button[aria-label="Remove description 2 from helper 1"]',
    );

    act(() => {
      removeButton.click();
    });

    expect(descriptionInputs()).toHaveLength(1);
    expect(descriptionInputs()[0].value).toBe('');
  });

  it('adds and removes description lines inside one row', () => {
    const descriptionRow = container.querySelector(
      'tr[data-nav-section="descriptions"][data-row-type="main"]',
    );
    const descriptionInputs = () =>
      descriptionRow.querySelectorAll('.description-line input[data-nav]');

    expect(descriptionInputs()).toHaveLength(1);

    const addButton = descriptionRow.querySelector(
      'button[aria-label="Add a description to row 1"]',
    );

    act(() => {
      addButton.click();
    });

    expect(descriptionInputs()).toHaveLength(2);

    setInputValue(descriptionInputs()[1], 'Route B');

    expect(descriptionInputs()[1].value).toBe('Route B');

    const removeButton = descriptionRow.querySelector(
      'button[aria-label="Remove description 2 from row 1"]',
    );

    act(() => {
      removeButton.click();
    });

    expect(descriptionInputs()).toHaveLength(1);
    expect(descriptionInputs()[0].value).toBe('');
  });

  it('moves the caret to the end when a text input receives focus', () => {
    const name = container.querySelector('#payslip-name');
    const vehicleType = container.querySelector('#payslip-vehicle-type');

    setInputValue(name, 'car');

    act(() => {
      vehicleType.focus();
    });

    act(() => {
      name.focus();
    });

    expect(name.selectionStart).toBe(3);
    expect(name.selectionEnd).toBe(3);
  });
});
