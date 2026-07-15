import type { DocketEntry } from "../types";
import { StatusStamp, type StampTone } from "./StatusStamp";
import "./BriefCard.css";

const PRIORITY_TONE: Record<string, StampTone> = {
  High: "high",
  Medium: "medium",
  Low: "low",
};

function statusStamp(entry: DocketEntry) {
  switch (entry.status) {
    case "processing":
      return <StatusStamp label="Processing…" tone="processing" tilt={0} />;
    case "saved":
      return <StatusStamp label="Saved to sheet" tone="saved" tilt={-3} />;
    case "duplicate":
      return <StatusStamp label="Duplicate" tone="duplicate" tilt={3} />;
    case "error":
      return <StatusStamp label="Failed" tone="error" tilt={-2} />;
    default:
      return null;
  }
}

function formatDeadline(deadline: string | null | undefined) {
  if (!deadline) return "Not specified";
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return deadline;
  return date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

export function BriefCard({ entry }: { entry: DocketEntry }) {
  const { brief } = entry;

  return (
    <article className="docket">
      <header className="docket__head">
        <div>
          <span className="docket__eyebrow">Request #{entry.id.slice(0, 6)}</span>
          <p className="docket__source">{entry.requestText}</p>
        </div>
        <div className="docket__head-stamps">{statusStamp(entry)}</div>
      </header>

      {entry.status === "error" && (
        <div className="docket__error">
          <strong>Something went wrong.</strong> {entry.errorMessage}
        </div>
      )}

      {brief && (
        <>
          <dl className="docket__ledger">
            <div className="docket__row">
              <dt>Asset type</dt>
              <dd>{brief.assetType}</dd>
            </div>
            <div className="docket__row">
              <dt># of assets</dt>
              <dd>{brief.numberOfAssets}</dd>
            </div>
            <div className="docket__row">
              <dt>Target audience</dt>
              <dd>{brief.targetAudience}</dd>
            </div>
            <div className="docket__row">
              <dt>Core message</dt>
              <dd>{brief.coreMessage}</dd>
            </div>
            <div className="docket__row">
              <dt>Deadline</dt>
              <dd>{formatDeadline(brief.deadline)}</dd>
            </div>
            <div className="docket__row">
              <dt>Priority</dt>
              <dd>
                <StatusStamp
                  label={brief.priority}
                  tone={PRIORITY_TONE[brief.priority] ?? "medium"}
                  tilt={-2}
                />
              </dd>
            </div>
          </dl>

          <div className="docket__notes">
            <div className="docket__note">
              <span className="docket__note-label">Missing information</span>
              {brief.missingInformation.length > 0 ? (
                <ul>
                  {brief.missingInformation.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="docket__note-empty">Nothing flagged — request was complete.</p>
              )}
            </div>
            <div className="docket__note">
              <span className="docket__note-label">Recommended next step</span>
              <p>{brief.recommendedNextStep}</p>
            </div>
          </div>
        </>
      )}
    </article>
  );
}
