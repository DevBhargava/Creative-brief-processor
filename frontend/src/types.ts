// Shared types for the Creative Brief Processor.
// These describe the contract between the frontend and the n8n webhook.

export type Priority = "High" | "Medium" | "Low";

export type RequestStatus = "idle" | "processing" | "saved" | "duplicate" | "error";

/** What the frontend sends to the n8n webhook. */
export interface BriefSubmission {
  requestText: string;
  submittedAt: string; // ISO timestamp
}

/** The structured brief that comes back from the n8n workflow. */
export interface StructuredBrief {
  assetType: string;
  numberOfAssets: number;
  targetAudience: string;
  coreMessage: string;
  deadline: string | null; // ISO date, or null if none could be found
  priority: Priority;
  missingInformation: string[];
  recommendedNextStep: string;
}

/** Full JSON payload returned by the n8n webhook. */
export interface WebhookResponse {
  ok: boolean;
  duplicate: boolean;
  savedToSheet: boolean;
  brief: StructuredBrief;
  requestText: string;
  requestId: string;
  receivedAt: string;
}

/** One row in the on-screen docket log. Updated in place as the webhook responds. */
export interface DocketEntry {
  id: string;
  requestText: string;
  submittedAt: string;
  status: RequestStatus;
  brief?: StructuredBrief;
  errorMessage?: string;
}
