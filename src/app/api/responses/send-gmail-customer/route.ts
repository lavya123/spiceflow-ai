
import { NextResponse, connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sendGmailMessage } from "@/lib/gmail-service";

export async function POST(request: Request) {
  await connection();

  try {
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

    const { data: draft, error: fetchError } = await supabaseAdmin
      .from("automated_responses")
      .select(`
        id,
        channel,
        status,
        recipient,
        subject,
        message,
        enquiries (
          customers (
            email
          )
        )
      `)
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
          message: "Only Draft email responses can be sent.",
        },
        { status: 400 }
      );
    }

    const enquiry = Array.isArray(draft.enquiries)
      ? draft.enquiries[0]
      : draft.enquiries;

    const customer = enquiry?.customers
      ? Array.isArray(enquiry.customers)
        ? enquiry.customers[0]
        : enquiry.customers
      : null;

    const recipient = (draft.recipient || customer?.email || "")
      .trim()
      .toLowerCase();

    if (
      !recipient ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "The customer does not have a valid email address.",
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

    const { data: claimed, error: claimError } = await supabaseAdmin.rpc(
      "claim_gmail_send",
      { p_response_id: responseId }
    );

    if (claimError) {
      console.error("Customer Gmail claim error:", claimError);

      return NextResponse.json(
        { success: false, message: "Unable to reserve this email send." },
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

    const subject = draft.subject?.trim() || "SpiceFlow AI Response";

    let emailResult: Awaited<ReturnType<typeof sendGmailMessage>>;

    try {
      emailResult = await sendGmailMessage({
        recipient,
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
          recipient,
          subject,
          provider: "Gmail",
          email_type: "Customer",
          status: "Failed",
          error_message: errorMessage.slice(0, 1000),
        });

      if (logError) {
        console.error("Customer Gmail failure log error:", logError);
      }

      console.error("Customer Gmail send error:", error);

      return NextResponse.json(
        {
          success: false,
          message: "Gmail could not send the customer email.",
        },
        { status: 502 }
      );
    }

    const { error: logError } = await supabaseAdmin
      .from("email_activity_logs")
      .insert({
        response_id: draft.id,
        recipient,
        subject,
        provider: "Gmail",
        email_type: "Customer",
        status: "Accepted",
        provider_email_id: emailResult.messageId,
      });

    if (logError) {
      console.error("Customer Gmail success log error:", logError);

      return NextResponse.json(
        {
          success: false,
          message:
            "Gmail accepted the email, but activity logging failed. Do not retry.",
        },
        { status: 500 }
      );
    }

    const { error: updateError } = await supabaseAdmin
      .from("automated_responses")
      .update({
        status: "Sent",
        sent_at: new Date().toISOString(),
      })
      .eq("id", draft.id);

    if (updateError) {
      console.error("Response status update error:", updateError);

      return NextResponse.json(
        {
          success: false,
          message:
            "Gmail accepted the email, but the response status could not be updated. Do not retry.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Customer email accepted by Gmail.",
      recipient,
      provider_email_id: emailResult.messageId,
    });
  } catch (error) {
    console.error("Customer Gmail API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process the customer email.",
      },
      { status: 500 }
    );
  }
}
