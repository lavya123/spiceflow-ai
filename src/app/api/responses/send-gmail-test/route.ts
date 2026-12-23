
import { NextResponse, connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sendGmailMessage } from "@/lib/gmail-service";

export async function POST(request: Request) {
  await connection();

  try {
    // Verify admin session.
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const userEmail = user.email?.trim().toLowerCase();

    if (!adminEmail || !userEmail || userEmail !== adminEmail) {
      return NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const responseId = body?.responseId;

    if (
      typeof responseId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(responseId)
    ) {
      return NextResponse.json(
        { success: false, message: "A valid response ID is required." },
        { status: 400 }
      );
    }

    // Always send the test to the authenticated admin's configured address.
    const testRecipient = adminEmail;

    const { data: draft, error: fetchError } = await supabaseAdmin
      .from("automated_responses")
      .select("id, channel, status, subject, message")
      .eq("id", responseId)
      .single();

    if (fetchError || !draft) {
      return NextResponse.json(
        { success: false, message: "Response draft not found." },
        { status: 404 }
      );
    }

    if (draft.status !== "Draft" || draft.channel !== "Email") {
      return NextResponse.json(
        {
          success: false,
          message: "Only Draft email responses can be test-sent.",
        },
        { status: 400 }
      );
    }

    if (!draft.message?.trim()) {
      return NextResponse.json(
        { success: false, message: "The email message is empty." },
        { status: 400 }
      );
    }

    // Atomically claim the draft before sending.
    const { data: claimed, error: claimError } = await supabaseAdmin.rpc(
      "claim_gmail_send",
      { p_response_id: responseId }
    );

    if (claimError) {
      console.error("Gmail send claim error:", claimError);

      return NextResponse.json(
        { success: false, message: "Unable to reserve this test send." },
        { status: 500 }
      );
    }

    if (claimed !== true) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This response is already being processed or has already been sent.",
        },
        { status: 409 }
      );
    }

    const subject = `[GMAIL TEST] ${draft.subject || "SpiceFlow AI Response"}`;

    let emailResult: Awaited<ReturnType<typeof sendGmailMessage>>;

    try {
      emailResult = await sendGmailMessage({
        recipient: testRecipient,
        subject,
        message: draft.message,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown Gmail error.";

      const { error: logError } = await supabaseAdmin
        .from("email_activity_logs")
        .insert({
          response_id: draft.id,
          recipient: testRecipient,
          subject,
          provider: "Gmail",
          email_type: "Test",
          status: "Failed",
          error_message: errorMessage.slice(0, 1000),
        });

      if (logError) {
        console.error("Gmail failure log error:", logError);
      }

      console.error("Gmail test send error:", error);

      return NextResponse.json(
        {
          success: false,
          message: "Gmail could not send the test email.",
          logged: !logError,
        },
        { status: 502 }
      );
    }

    // Record successful Gmail acceptance.
    const { error: logError } = await supabaseAdmin
      .from("email_activity_logs")
      .insert({
        response_id: draft.id,
        recipient: testRecipient,
        subject,
        provider: "Gmail",
        email_type: "Test",
        status: "Accepted",
        provider_email_id: emailResult.messageId,
      });

    if (logError) {
      // Keep the claim in place to avoid an immediate duplicate retry.
      console.error("Gmail success log error:", logError);

      return NextResponse.json(
        {
          success: false,
          message:
            "Gmail accepted the email, but activity logging failed. Do not retry immediately.",
        },
        { status: 500 }
      );
    }

    // The claim is intentionally retained. It expires after 10 minutes
    // and can then be reclaimed for another test.

    return NextResponse.json({
      success: true,
      message: "Gmail test email accepted.",
      test_recipient: testRecipient,
      provider_email_id: emailResult.messageId,
      logged: true,
    });
  } catch (error) {
    console.error("Gmail test API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to process the Gmail test email." },
      { status: 500 }
    );
  }
}
