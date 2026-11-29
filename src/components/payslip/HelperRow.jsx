import { formatPeso, toDescriptionLines } from '../../lib/format';
import NumericInput from '../ui/NumericInput';

export default function HelperRow({
  row,
  index,
  onUpdate,
  onRemove,
  onLineChange,
  onAddLine,
  onRemoveLine,
}) {
  const lines = toDescriptionLines(row.description);
  const isEmpty =
    !String(row.name ?? '').trim() &&
    !lines.some((line) => line.trim()) &&
    !row.rate;

  return (
    <tr
      className={isEmpty ? 'payslip-row-empty' : undefined}
      data-nav-row
      data-nav-section="helpers"
      data-row-type="main"
      data-row-id={row.id}
    >
      <td className="row-number">{index + 1}</td>

      <td>
        <input
          type="text"
          data-nav
          className="form-control form-control-sm table-input"
          value={row.name}
          onChange={(event) => onUpdate('name', event.target.value)}
          placeholder="Name"
          aria-label={`Name of helper ${index + 1}`}
          autoComplete="off"
        />
      </td>

      <td>
        <div className="description-lines">
          {lines.map((line, lineIndex) => (
            <div className="description-line" key={lineIndex}>
              <input
                type="text"
                data-nav
                className="form-control form-control-sm table-input"
                value={line}
                onChange={(event) =>
                  onLineChange(lineIndex, event.target.value)
                }
                placeholder={
                  lineIndex === 0 ? 'Description' : 'Another description'
                }
                aria-label={
                  lineIndex === 0
                    ? `Description for helper ${index + 1}`
                    : `Description ${lineIndex + 1} for helper ${index + 1}`
                }
                autoComplete="off"
              />

              {lines.length > 1 ? (
                <button
                  type="button"
                  className="description-line-remove"
                  onClick={() => onRemoveLine(lineIndex)}
                  aria-label={`Remove description ${lineIndex + 1} from helper ${index + 1}`}
                  title="Remove description"
                >
                  <i className="bi bi-x-lg" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          ))}

          <button
            type="button"
            data-nav
            className="description-line-add"
            onClick={onAddLine}
            aria-label={`Add a description to helper ${index + 1}`}
          >
            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
            Add description
          </button>
        </div>
      </td>

      <td className="numeric-cell">
        <NumericInput
          data-nav
          integer
          value={row.number}
          onValueChange={(value) => onUpdate('number', value)}
          className="form-control-sm table-input text-end"
          placeholder="0"
          aria-label={`Number of helpers for helper row ${index + 1}`}
        />
      </td>

      <td className="numeric-cell">
        <NumericInput
          data-nav
          integer
          value={row.trips}
          onValueChange={(value) => onUpdate('trips', value)}
          className="form-control-sm table-input text-end"
          placeholder="1"
          aria-label={`Trips for helper ${index + 1}`}
        />
      </td>

      <td className="numeric-cell">
        <NumericInput
          data-nav
          value={row.rate}
          onValueChange={(value) => onUpdate('rate', value)}
          className="form-control-sm table-input text-end"
          placeholder="0.00"
          aria-label={`Rate for helper row ${index + 1}`}
        />
      </td>

      <td className="amount-cell text-end">{formatPeso(row.amount)}</td>

      <td className="row-action no-print">
        <button
          type="button"
          className="btn btn-sm btn-link row-remove"
          onClick={onRemove}
          aria-label={`Remove helper row ${index + 1}`}
          title="Remove row"
        >
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>
      </td>
    </tr>
  );
}
