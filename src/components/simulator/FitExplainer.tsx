import catalog from "../../simulation/catalog.json";
import { hasKey, type FilterKey } from "../../simulation/config";

export function FitExplainer({ isolation }: { isolation: FilterKey }) {
  const levels = hasKey(catalog.fitLevels, isolation) ? catalog.fitLevels[isolation] : null;
  return (
    <details className="fit-explainer">
      <summary>What’s fit?</summary>
      <div className="fit-explainer-body">
        <div className="fit-illustration" aria-hidden="true">
          <div className="fit-head" />
          <div className="fit-neck" />
          <div key={isolation} className="fit-headphones">
            <div className="fit-headband" />
            <div className="fit-earcup" />
            <div className="fit-earcup" />
          </div>
        </div>
        <div className="fit-explainer-copy">
          <p>
            The lab took the headphones off and put them back on for each trial. Small shifts can
            change how much noise gets through. The trial numbers don’t describe specific positions.
            <strong> Typical</strong> combines the five trials using their median.
          </p>
          {levels ? (
            <figure className="fit-chart" aria-live="polite">
              <figcaption>
                {catalog.fitSampleHz} Hz low-frequency noise · Compared with bare ears
              </figcaption>
              {levels.map((db, index) => {
                const ear = index === 0 ? "Left ear" : "Right ear";
                const difference =
                  db === 0
                    ? "No change"
                    : `${Math.abs(db).toFixed(1)} dB ${db < 0 ? "less" : "more"}`;
                return (
                  <div className="fit-chart-row" key={ear}>
                    <span>{ear}</span>
                    <div className="fit-chart-track" aria-hidden="true">
                      <div
                        className={db > 0 ? "fit-chart-more" : ""}
                        style={{ width: `${Math.min(100, Math.abs(db) * 2)}%` }}
                      />
                    </div>
                    <span className="fit-chart-value">{difference}</span>
                  </div>
                );
              })}
            </figure>
          ) : (
            <p>Choose a headphone mode to see the lab measurements.</p>
          )}
        </div>
      </div>
    </details>
  );
}
