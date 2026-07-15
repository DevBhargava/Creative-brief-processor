import "./StatusStamp.css";

export type StampTone = "high" | "medium" | "low" | "processing" | "saved" | "duplicate" | "error";

interface StatusStampProps {
  label: string;
  tone: StampTone;
  /** Small rotation variance so repeated stamps don't look copy-pasted. */
  tilt?: number;
}

export function StatusStamp({ label, tone, tilt = -4 }: StatusStampProps) {
  return (
    <span
      className={`stamp stamp--${tone}`}
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      {label}
    </span>
  );
}
