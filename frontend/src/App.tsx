import { useState } from "react";
import { BriefForm } from "./components/BriefForm";
import { BriefCard } from "./components/BriefCard";
import { submitBriefRequest, BriefApiError } from "./utils/api";
import type { DocketEntry } from "./types";
import "./App.css";

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

export default function App() {
  const [entries, setEntries] = useState<DocketEntry[]>([]);
  const isProcessing = entries.some((e) => e.status === "processing");

  async function handleSubmit(requestText: string) {
    const id = makeId();
    const submittedAt = new Date().toISOString();

    // Add the entry immediately in a "processing" state - this is what lets
    // the status update in place later without any page reload.
    setEntries((prev) => [{ id, requestText, submittedAt, status: "processing" }, ...prev]);

    try {
      const result = await submitBriefRequest(requestText);
      setEntries((prev) =>
        prev.map((entry) =>
          entry.id === id
            ? {
                ...entry,
                status: result.duplicate ? "duplicate" : "saved",
                brief: result.brief,
              }
            : entry
        )
      );
    } catch (err) {
      const message =
        err instanceof BriefApiError
          ? err.message
          : "An unexpected error occurred while contacting the workflow.";
      setEntries((prev) =>
        prev.map((entry) =>
          entry.id === id ? { ...entry, status: "error", errorMessage: message } : entry
        )
      );
    }
  }

  return (
    <div className="page">
      <header className="masthead">
        <span className="masthead__eyebrow">Internal tool · Creative Ops</span>
        <h1 className="masthead__title">Creative Brief Processor</h1>
        <p className="masthead__subtitle">
          Paste a messy request from Slack or email. Get back a structured production
          docket — asset type, audience, deadline, priority — saved straight to the team
          sheet.
        </p>
      </header>

      <main className="layout">
        <div className="layout__form">
          <BriefForm onSubmit={handleSubmit} isProcessing={isProcessing} />
        </div>

        <div className="layout__results">
          {entries.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state__label">No requests yet</span>
              <p>Submit a request on the left and its docket will appear here.</p>
            </div>
          ) : (
            <div className="docket-log">
              {entries.map((entry) => (
                <BriefCard key={entry.id} entry={entry} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
