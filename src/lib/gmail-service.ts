
import "server-only";
import { google } from "googleapis";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { decryptGmailToken } from "@/lib/gmail-token-encryption";

const SENDER_EMAIL = "spiceflowproject@gmail.com";

function validateEmail(email: string): boolean {
  return (
    email.length <= 254 &&
    /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?)+$/i.test(
      email
    )
  );
}

export async function sendGmailMessage({
  recipient,
  subject,
  message,
}: {
  recipient: string;
  subject: string;
  message: string;
}) {
  const safeRecipient = recipient?.trim();
  const safeSubject = subject?.replace(/[\r\n]+/g, " ").trim();
  const safeMessage = message?.trim();

  // Validate recipient.
  if (!safeRecipient || !validateEmail(safeRecipient)) {
    throw new Error("A valid recipient email address is required.");
  }

  // Validate subject.
  if (!safeSubject || safeSubject.length > 200) {
    throw new Error("Email subject must contain 1–200 characters.");
  }

  // Validate message.
  if (!safeMessage || safeMessage.length > 100000) {
    throw new Error("Email message is empty or exceeds the allowed length.");
  }

  const { data: connection, error } = await supabaseAdmin
    .from("gmail_connections")
    .select("refresh_token")
    .eq("email", SENDER_EMAIL)
    .single();

  if (error || !connection?.refresh_token) {
    throw new Error("SpiceFlow Gmail account is not connected.");
  }

  const refreshToken = decryptGmailToken(connection.refresh_token);

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error("Google OAuth credentials are missing.");
  }

  const oauth2Client = new google.auth.OAuth2(
    clientId,
    clientSecret,
    redirectUri
  );

  oauth2Client.setCredentials({
    refresh_token: refreshToken,
  });

  const gmail = google.gmail({
    version: "v1",
    auth: oauth2Client,
  });

  const encodedSubject = `=?UTF-8?B?${Buffer.from(
    safeSubject
  ).toString("base64")}?=`;

  const rawEmail = [
    `From: SpiceFlow AI <${SENDER_EMAIL}>`,
    `To: ${safeRecipient}`,
    `Subject: ${encodedSubject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(safeMessage, "utf8").toString("base64"),
  ].join("\r\n");

  const encodedMessage = Buffer.from(rawEmail).toString("base64url");

  const result = await gmail.users.messages.send({
    userId: "me",
    requestBody: {
      raw: encodedMessage,
    },
  });

  if (!result.data.id) {
    throw new Error("Gmail did not return a message ID.");
  }

  return {
    messageId: result.data.id,
    sender: SENDER_EMAIL,
    recipient: safeRecipient,
  };
}
