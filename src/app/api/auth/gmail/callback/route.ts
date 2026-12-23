
import { NextRequest, NextResponse, connection } from "next/server";
import { google } from "googleapis";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { encryptGmailToken } from "@/lib/gmail-token-encryption";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const EXPECTED_EMAIL = "spiceflowproject@gmail.com";

export async function GET(request: NextRequest) {
  // Keep this outside try/catch so Next.js can handle dynamic rendering.
  await connection();

  const clearCookie = (response: NextResponse) => {
    response.cookies.set("gmail_oauth_state", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  };

  try {
    const code = request.nextUrl.searchParams.get("code");
    const state = request.nextUrl.searchParams.get("state");
    const oauthError = request.nextUrl.searchParams.get("error");
    const savedState = request.cookies.get("gmail_oauth_state")?.value;

    if (oauthError) {
      return clearCookie(
        NextResponse.json(
          { success: false, message: "Gmail authorisation was cancelled." },
          { status: 400 }
        )
      );
    }

    if (!code || !state || !savedState || state !== savedState) {
      return clearCookie(
        NextResponse.json(
          {
            success: false,
            message: "Invalid Gmail OAuth state. Please reconnect.",
          },
          { status: 400 }
        )
      );
    }

    // Verify the admin session.
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return clearCookie(
        NextResponse.json(
          {
            success: false,
            message: "Admin session expired. Please log in again.",
          },
          { status: 401 }
        )
      );
    }

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const userEmail = user.email?.trim().toLowerCase();

    if (!adminEmail || !userEmail || userEmail !== adminEmail) {
      return clearCookie(
        NextResponse.json(
          { success: false, message: "Forbidden. Admin access required." },
          { status: 403 }
        )
      );
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = process.env.GOOGLE_REDIRECT_URI;

    if (!clientId || !clientSecret || !redirectUri) {
      throw new Error("Google OAuth credentials are not configured.");
    }

    const oauth2Client = new google.auth.OAuth2(
      clientId,
      clientSecret,
      redirectUri
    );

    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.refresh_token) {
      return clearCookie(
        NextResponse.json(
          {
            success: false,
            message:
              "Google did not return a refresh token. Revoke the existing app access and reconnect.",
          },
          { status: 400 }
        )
      );
    }

    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({
      version: "v2",
      auth: oauth2Client,
    });

    const { data: account } = await oauth2.userinfo.get();

    if (
      !account.email ||
      account.email.toLowerCase() !== EXPECTED_EMAIL ||
      account.verified_email !== true
    ) {
      return clearCookie(
        NextResponse.json(
          {
            success: false,
            message:
              "Please connect the authorised SpiceFlow AI Gmail account.",
          },
          { status: 403 }
        )
      );
    }

    const encryptedToken = encryptGmailToken(tokens.refresh_token);

    const { error: saveError } = await supabaseAdmin
      .from("gmail_connections")
      .upsert(
        {
          email: EXPECTED_EMAIL,
          refresh_token: encryptedToken,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "email" }
      );

    if (saveError) {
      console.error("Gmail token storage error:", saveError);
      throw new Error("Unable to save Gmail connection.");
    }

    return clearCookie(
      NextResponse.json({
        success: true,
        message: "Gmail account connected successfully.",
        account: EXPECTED_EMAIL,
      })
    );
  } catch (error) {
    console.error("Gmail OAuth callback error:", error);

    return clearCookie(
      NextResponse.json(
        {
          success: false,
          message: "Unable to complete Gmail connection.",
        },
        { status: 500 }
      )
    );
  }
}
