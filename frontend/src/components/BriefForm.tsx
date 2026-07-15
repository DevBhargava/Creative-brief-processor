import { useState } from "react";
import "./BriefForm.css";

const EXAMPLE =
  "We need three LinkedIn ads for our cybersecurity campaign targeting CISOs. Focus on the risks of legacy VPNs. We need the first draft by Friday.";

interface BriefFormProps {
  onSubmit: (requestText: string) => void;
  isProcessing: boolean;
}

export function BriefForm({ onSubmit, isProcessing }: BriefFormProps) {
  const [requestText, setRequestText] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = requestText.trim();
    if (!trimmed || isProcessing) return;
    onSubmit(trimmed);
  }

  return (
    <form className="ticket" onSubmit={handleSubmit}>
      <div className="ticket__header">
        <span className="ticket__eyebrow">Intake</span>
        <h2 className="ticket__title">Paste the request</h2>
      </div>

      <label className="ticket__label" htmlFor="requestText">
        Raw request, exactly as it came in (Slack, email, whatever)
      </label>
      <textarea
        id="requestText"
        className="ticket__textarea"
        value={requestText}
        onChange={(e) => setRequestText(e.target.value)}
        placeholder={EXAMPLE}
        rows={7}
        disabled={isProcessing}
        required
      />

      <div className="ticket__footer">
        <button
          type="button"
          className="ticket__ghost-button"
          onClick={() => setRequestText(EXAMPLE)}
          disabled={isProcessing}
        >
          Use example
        </button>
        <button type="submit" className="ticket__submit-button" disabled={isProcessing}>
          {isProcessing ? "Processing…" : "Process request"}
        </button>
      </div>
    </form>
  );
}
