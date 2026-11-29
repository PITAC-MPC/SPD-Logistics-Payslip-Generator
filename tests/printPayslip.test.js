import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { computePayslip } from '../src/lib/calculations';
import PrintPayslip from '../src/print/PrintPayslip';

function makeState(overrides = {}) {
  return {
    meta: {
      name: '',
      vehicleType: '',
      plateNo: '',
      date: '2026-10-20',
    },
    descriptions: [],
    deductions: [],
    helpers: [],
    helperDeductions: [],
    ...overrides,
  };
}

function renderPrint(state) {
  return renderToStaticMarkup(
    createElement(PrintPayslip, {
      meta: state.meta,
      totals: computePayslip(state),
      deductions: state.deductions,
      helperDeductions: state.helperDeductions,
    }),
  );
}

describe('print helper section', () => {
  it('hides the helper section when there are no helpers', () => {
    const markup = renderPrint(makeState());

    expect(markup).not.toContain('print-helpers');
    expect(markup).not.toContain('Helpers');
  });

  it('hides the helper section when helper rows are empty', () => {
    const markup = renderPrint(
      makeState({
        helpers: [
          {
            id: 'h1',
            name: '',
            description: '',
            number: '1',
            rate: '',
          },
          { id: 'h2', name: '', description: '', number: '', rate: '   ' },
        ],
      }),
    );

    expect(markup).not.toContain('print-helpers');
    expect(markup).not.toContain('Helpers');
  });

  it('hides the helper section even when helper deductions exist', () => {
    const markup = renderPrint(
      makeState({
        helperDeductions: [{ id: 'hd1', reason: 'Cash advance', amount: '50' }],
      }),
    );

    expect(markup).not.toContain('print-helpers');
    expect(markup).not.toContain('Helpers');
  });

  it('shows the helper section when at least one helper has a rate', () => {
    const markup = renderPrint(
      makeState({
        helpers: [
          {
            id: 'h1',
            name: 'Juan',
            description: 'Route B',
            number: '1',
            trips: '2',
            rate: '200',
          },
        ],
      }),
    );
    const helperSection = markup.slice(markup.indexOf('print-helpers'));

    expect(markup).toContain('print-helpers');
    expect(helperSection).not.toContain('print-section-heading');
    expect(helperSection).not.toContain('Helpers');
    expect(helperSection).toContain('<thead');
    expect(helperSection).toContain('<th scope="col">Name</th>');
    expect(helperSection).toContain('<th scope="col">Description</th>');
    expect(helperSection).toContain('>Number<');
    expect(helperSection).toContain('>Trips<');
    expect(helperSection).toContain('>Amount<');
    expect(helperSection).toContain('print-trips-total">2<');
    expect(markup).toContain('Juan');
    expect(markup).toContain('Route B');
  });

  it('shows the helper section for name or description only rows', () => {
    const markup = renderPrint(
      makeState({
        helpers: [
          { id: 'h1', name: 'Juan', description: '', rate: '' },
          { id: 'h2', name: '', description: 'Route B', rate: '' },
        ],
      }),
    );

    expect(markup).toContain('print-helpers');
    expect(markup).toContain('Juan');
    expect(markup).toContain('Route B');
  });

  it('renders multiple helper descriptions in one row', () => {
    const markup = renderPrint(
      makeState({
        helpers: [
          {
            id: 'h1',
            name: 'Juan',
            description: ['Route A', 'Route B'],
            number: '1',
            trips: '2',
            rate: '100',
          },
        ],
      }),
    );

    expect(markup).toContain(
      '<div class="print-description-line">Route A</div>',
    );
    expect(markup).toContain(
      '<div class="print-description-line">Route B</div>',
    );
    expect(markup).toContain('print-trips-total">2<');
    expect(markup).toContain('₱200.00');
  });
});

describe('print description lines', () => {
  it('renders multiple descriptions in one row with a single total', () => {
    const markup = renderPrint(
      makeState({
        descriptions: [
          {
            id: 'd1',
            description: ['Route A', 'Route B'],
            trips: '2',
            rate: '100',
          },
        ],
      }),
    );

    expect(markup).toContain(
      '<div class="print-description-line">Route A</div>',
    );
    expect(markup).toContain(
      '<div class="print-description-line">Route B</div>',
    );
    expect(markup).toContain('print-trips-total">2<');
    expect(markup).toContain('₱200.00');
  });
});

describe('print deductions', () => {
  it('places the deduction total below the listed deductions', () => {
    const markup = renderPrint(
      makeState({
        deductions: [
          { id: 'd1', reason: 'Fuel', amount: '100' },
          { id: 'd2', reason: 'Toll', amount: '50' },
        ],
      }),
    );
    const totalIndex = markup.indexOf('print-summary-deductions-total');

    expect(markup).toContain(
      '<div class="print-summary-deductions-head"><span>Deductions</span></div>',
    );
    expect(markup.indexOf('>Fuel<')).toBeLessThan(totalIndex);
    expect(markup.indexOf('>Toll<')).toBeLessThan(totalIndex);
    expect(markup.slice(totalIndex)).toContain(
      '<span>Total</span><span>₱150.00</span>',
    );
  });
});

describe('print headings', () => {
  it('uses Trips instead of Quantity', () => {
    const markup = renderPrint(makeState());

    expect(markup).toContain('>Trips<');
    expect(markup).not.toContain('Quantity');
  });
});

describe('print trips totals', () => {
  it('totals driver trips in a table footer', () => {
    const markup = renderPrint(
      makeState({
        descriptions: [
          { id: 't1', description: 'Route A', trips: '2', rate: '100' },
          { id: 't2', description: 'Route B', trips: '3', rate: '100' },
        ],
      }),
    );

    expect(markup).toContain('<tfoot>');
    expect(markup).toContain('print-trips-total">5<');
  });

  it('totals helper trips in the helper table footer', () => {
    const markup = renderPrint(
      makeState({
        helpers: [
          { id: 'h1', name: 'Juan', number: '1', trips: '2', rate: '200' },
          { id: 'h2', name: 'Pedro', number: '2', trips: '3', rate: '200' },
        ],
      }),
    );
    const helperSection = markup.slice(markup.indexOf('print-helpers'));

    expect(helperSection).toContain('<tfoot>');
    expect(helperSection).toContain('print-trips-total">5<');
  });
});
