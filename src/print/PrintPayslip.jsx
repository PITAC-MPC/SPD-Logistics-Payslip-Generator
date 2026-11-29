import PrintFooter from '../components/payslip/PrintFooter';
import {
  formatDateLong,
  formatPeso,
  toDescriptionLines,
  toNumber,
} from '../lib/format';

function hasDescriptionContent(row) {
  const lines = toDescriptionLines(row.description);

  return Boolean(
    lines.some((line) => line.trim()) ||
    String(row.trips ?? row.quantity ?? '').trim() ||
    String(row.rate ?? '').trim(),
  );
}

function hasHelperContent(row) {
  const lines = toDescriptionLines(row.description);

  return Boolean(
    String(row.name ?? '').trim() ||
    lines.some((line) => line.trim()) ||
    String(row.rate ?? '').trim(),
  );
}

function PrintSummary({ total, deduction, deductions = [], net }) {
  const deductionRows = deductions.filter(
    (row) => String(row.reason ?? '').trim() || toNumber(row.amount) > 0,
  );

  return (
    <div className="print-summary">
      <div className="print-summary-row">
        <span>Total</span>
        <span>{formatPeso(total)}</span>
      </div>
      {deductionRows.length ? (
        <>
          <div className="print-summary-deductions-head">
            <span>Deductions</span>
          </div>
          {deductionRows.map((row) => (
            <div className="print-summary-deduction-row" key={row.id}>
              <span>{String(row.reason ?? '').trim() || 'Deduction'}</span>
              <span>{formatPeso(row.amount)}</span>
            </div>
          ))}
          <div className="print-summary-row print-summary-deductions-total">
            <span>Total</span>
            <span>{formatPeso(deduction)}</span>
          </div>
        </>
      ) : (
        <div className="print-summary-row">
          <span>Deduction</span>
          <span>{formatPeso(deduction)}</span>
        </div>
      )}
      <div className="print-summary-row print-summary-net highlight">
        <span>Net</span>
        <span>{formatPeso(net)}</span>
      </div>
    </div>
  );
}

export default function PrintPayslip({
  meta,
  totals,
  deductions,
  helperDeductions,
}) {
  const descriptions = (totals?.descriptionRows ?? []).filter(
    hasDescriptionContent,
  );
  const helpers = (totals?.helperRows ?? []).filter(hasHelperContent);

  return (
    <article className="print-document">
      <header className="print-header">
        <div>
          <div className="print-kicker">
            San Victores St., Brgy. 9, Malaybalay City
          </div>
          <div className="print-kicker">Special Project Division</div>
          <h1 className="print-title">Pitac Multipurpose Cooperative</h1>
        </div>
        <div className="print-note"></div>
      </header>

      <section className="print-meta">
        <div className="print-meta-item">
          <span className="print-meta-label">Name</span>
          <span className="print-meta-value">{meta.name || '\u00a0'}</span>
        </div>
        <div className="print-meta-item">
          <span className="print-meta-label">Vehicle Type</span>
          <span className="print-meta-value">
            {meta.vehicleType || '\u00a0'}
          </span>
        </div>
        <div className="print-meta-item">
          <span className="print-meta-label">Plate No.</span>
          <span className="print-meta-value">{meta.plateNo || '\u00a0'}</span>
        </div>
        <div className="print-meta-item">
          <span className="print-meta-label">Date</span>
          <span className="print-meta-value">
            {formatDateLong(meta.date) || '\u00a0'}
          </span>
        </div>
      </section>

      <hr className="print-rule" />

      <section className="print-section">
        <div className="print-section-heading">
          <span className="print-section-eyebrow">Payouts</span>
        </div>

        <table className="print-table">
          <colgroup>
            <col className="print-col-index" />
            <col />
            <col className="print-col-trips" />
            <col className="print-col-rate" />
            <col className="print-col-amount" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="print-row-number">
                #
              </th>
              <th scope="col">Description</th>
              <th scope="col" className="print-num">
                Trips
              </th>
              <th scope="col" className="print-num">
                Rate (&#8369;)
              </th>
              <th scope="col" className="print-num">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {descriptions.map((row, index) => (
              <tr key={row.id}>
                <td className="print-row-number">{index + 1}</td>
                <td>
                  {toDescriptionLines(row.description)
                    .filter((line) => line.trim())
                    .map((line, lineIndex) => (
                      <div className="print-description-line" key={lineIndex}>
                        {line}
                      </div>
                    ))}
                </td>
                <td className="print-num">{row.trips}</td>
                <td className="print-num">{row.rate}</td>
                <td className="print-num print-amount">
                  {formatPeso(row.amount)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="print-row-number" />
              <td>Total</td>
              <td className="print-num print-trips-total">
                {totals?.descriptionTrips ?? 0}
              </td>
              <td />
              <td />
            </tr>
          </tfoot>
        </table>

        <PrintSummary
          total={totals?.descriptionTotal ?? 0}
          deduction={totals?.descriptionDeduction ?? 0}
          deductions={deductions}
          net={totals?.descriptionNet ?? 0}
        />
      </section>

      {helpers.length > 0 ? (
        <section className="print-section print-helpers">
          <table className="print-table">
            <colgroup>
              <col className="print-col-index" />
              <col className="print-col-name" />
              <col />
              <col className="print-col-number" />
              <col className="print-col-trips" />
              <col className="print-col-rate" />
              <col className="print-col-amount" />
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="print-row-number">
                  #
                </th>
                <th scope="col">Name</th>
                <th scope="col">Description</th>
                <th scope="col" className="print-num">
                  Number
                </th>
                <th scope="col" className="print-num">
                  Trips
                </th>
                <th scope="col" className="print-num">
                  Rate (&#8369;)
                </th>
                <th scope="col" className="print-num">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {helpers.map((row, index) => (
                <tr key={row.id}>
                  <td className="print-row-number">{index + 1}</td>
                  <td>{row.name}</td>
                  <td>
                    {toDescriptionLines(row.description)
                      .filter((line) => line.trim())
                      .map((line, lineIndex) => (
                        <div className="print-description-line" key={lineIndex}>
                          {line}
                        </div>
                      ))}
                  </td>
                  <td className="print-num">{row.number}</td>
                  <td className="print-num">{row.trips}</td>
                  <td className="print-num">{row.rate}</td>
                  <td className="print-num print-amount">
                    {formatPeso(row.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="print-row-number" />
                <td>Total</td>
                <td />
                <td />
                <td className="print-num print-trips-total">
                  {totals?.helperTrips ?? 0}
                </td>
                <td />
                <td />
              </tr>
            </tfoot>
          </table>

          <PrintSummary
            total={totals?.helperTotal ?? 0}
            deduction={totals?.helperDeduction ?? 0}
            deductions={helperDeductions}
            net={totals?.helperNet ?? 0}
          />
        </section>
      ) : null}

      <PrintFooter />
    </article>
  );
}
