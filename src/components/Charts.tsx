import type { CSSProperties } from "react";

type MonthProps = {
  title: string;
  labels: string[];
  values: number[];
  format?: (value: number) => string;
  short?: (value: number) => string;
};

const plain = (value: number) => value.toLocaleString("en-IN");

/** One measure, month by month. The exact figure shows on hover, tap or focus. */
export const MonthBars = ({ title, labels, values, format = plain, short = format }: MonthProps) => {
  const top = Math.max(...values, 0);
  const total = values.reduce((sum, value) => sum + value, 0);

  return (
    <figure className="chart">
      <figcaption>
        <strong>{title}</strong>
        <span>
          {format(total)} in {values.length} months
        </span>
      </figcaption>
      {total === 0 ? (
        <p className="chart-empty">Nothing in these months yet.</p>
      ) : (
        <ol className="month-bars">
          {values.map((value, index) => (
            <li
              key={index}
              tabIndex={0}
              aria-label={`${labels[index]}: ${format(value)}`}
              style={{ "--size": `${(value / top) * 100}%` } as CSSProperties}
            >
              <span className="bar-area">
                {value > 0 && (value === top || index === values.length - 1) && (
                  <span className="bar-label">{short(value)}</span>
                )}
                <span className="bar" />
                <span className="bar-tip">
                  <strong>{format(value)}</strong> {labels[index]}
                </span>
              </span>
              <span className="bar-name">{labels[index]}</span>
            </li>
          ))}
        </ol>
      )}
    </figure>
  );
};

type ShareProps = {
  title: string;
  rows: { label: string; value: number }[];
  format?: (value: number) => string;
};

/** Parts of a whole. Bars line up and carry their numbers, unlike a pie. */
export const ShareBars = ({ title, rows, format = plain }: ShareProps) => {
  const total = rows.reduce((sum, row) => sum + row.value, 0);

  return (
    <figure className="chart">
      <figcaption>
        <strong>{title}</strong>
        <span>{format(total)} in total</span>
      </figcaption>
      {total === 0 ? (
        <p className="chart-empty">Nothing to show yet.</p>
      ) : (
        <dl className="share-bars">
          {rows.map(({ label, value }) => {
            const percent = (value / total) * 100;
            return (
              <div key={label} style={{ "--size": `${percent}%` } as CSSProperties}>
                <dt>{label}</dt>
                <dd>
                  <span className="share-track">
                    <span />
                  </span>
                  <span className="share-value">
                    {format(value)} <small>{Math.round(percent)}%</small>
                  </span>
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </figure>
  );
};
