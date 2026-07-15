import type { WebhookResponse } from "../types";
import { hashRequestText } from "./normalize";

const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL as string | undefined;

export class BriefApiError extends Error {}

/**
 * Sends the raw request text to the n8n webhook and returns the structured
 * brief. Throws BriefApiError with a human-readable message on any failure
 * (missing config, network failure, non-2xx response, malformed JSON).
 */
export async function submitBriefRequest(requestText: string): Promise<WebhookResponse> {
  if (!WEBHOOK_URL) {
    throw new BriefApiError(
      "No n8n webhook URL is configured. Set VITE_N8N_WEBHOOK_URL in your .env file."
    );
  }

  const payload = {
    requestText,
    requestHash: hashRequestText(requestText),
    submittedAt: new Date().toISOString(),
  };

  let response: Response;
  try {
    response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new BriefApiError(
      "Couldn't reach the n8n workflow. Check that the workflow is active and your internet connection is working."
    );
  }

  if (!response.ok) {
    throw new BriefApiError(
      `The n8n workflow returned an error (HTTP ${response.status}). Check the workflow's execution log in n8n.`
    );
  }

  let data: WebhookResponse;
  try {
    data = await response.json();
  } catch {
    throw new BriefApiError("The n8n workflow returned a response that wasn't valid JSON.");
  }

  if (!data || typeof data !== "object" || !data.brief) {
    throw new BriefApiError("The n8n workflow returned an unexpected response shape.");
  }

  return data;
}
