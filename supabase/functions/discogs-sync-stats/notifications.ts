import { Resend } from "https://esm.sh/resend@2.0.0";

export const DISCOGS_NOTIFICATION_RECIPIENT = "teknolandproduction@gmail.com";
export const DISCOGS_NOTIFICATION_FROM = "Teknoland <onboarding@resend.dev>";

export interface DiscogsNotificationDelta {
  release_id: number;
  title: string | null;
  artist: string | null;
  delta_collection: number;
  delta_wantlist: number;
  delta_for_sale: number;
}

export interface DiscogsEmailPayload {
  from: string;
  to: string[];
  subject: string;
  text: string;
  html: string;
}

interface EmailSendResult {
  id?: string | null;
}

type EmailSender = (payload: DiscogsEmailPayload) => Promise<EmailSendResult | null | undefined>;

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const releaseName = (release: DiscogsNotificationDelta) => {
  const title = release.title?.trim() || `Release ${release.release_id}`;
  const artist = release.artist?.trim();
  return artist ? `${artist} - ${title}` : title;
};

export function buildDiscogsNotificationLines(releases: DiscogsNotificationDelta[]) {
  const lines: string[] = [];

  for (const release of releases) {
    const name = releaseName(release);
    if (release.delta_collection > 0) {
      lines.push(`${name} - +${release.delta_collection} en collection`);
    }
    if (release.delta_wantlist > 0) {
      lines.push(`${name} - +${release.delta_wantlist} en Wantlist`);
    }
    if (release.delta_for_sale > 0) {
      lines.push(`${name} - +${release.delta_for_sale} en vente`);
    }
  }

  return lines;
}

export function buildDiscogsNotificationEmail(releases: DiscogsNotificationDelta[]) {
  const lines = buildDiscogsNotificationLines(releases);
  if (!lines.length) return null;

  return {
    lines,
    subject: "[Teknoland] Nouvelles notifications Discogs",
    text: `Nouvelles notifications Discogs :\n\n${lines.map((line) => `. ${line}`).join("\n")}`,
    html: `
      <h2>Nouvelles notifications Discogs</h2>
      <ul>${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
      <p style="color: #666; font-size: 12px;">Email envoyé automatiquement après une synchronisation Discogs.</p>
    `,
  };
}

export async function sendDiscogsNotificationEmail(
  releases: DiscogsNotificationDelta[],
  options: { apiKey?: string; sender?: EmailSender } = {},
): Promise<{ sent: boolean; reason?: "no_changes"; lines: string[]; id?: string }> {
  const email = buildDiscogsNotificationEmail(releases);
  if (!email) return { sent: false, reason: "no_changes", lines: [] };

  const sender: EmailSender = options.sender ?? (async (payload) => {
    const apiKey = options.apiKey ?? Deno.env.get("RESEND_API_KEY");
    if (!apiKey) throw new Error("RESEND_API_KEY n'est pas configurée");

    const resend = new Resend(apiKey);
    const response = await resend.emails.send(payload);
    if (response.error) throw new Error(response.error.message);
    return response.data;
  });

  const result = await sender({
    from: DISCOGS_NOTIFICATION_FROM,
    to: [DISCOGS_NOTIFICATION_RECIPIENT],
    subject: email.subject,
    text: email.text,
    html: email.html,
  });

  return { sent: true, lines: email.lines, id: result?.id ?? undefined };
}
