
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { success: false, message: "Resend API key is not configured." },
        { status: 500 }
      );
    }

    const { responseId } = await request.json();

    if (!responseId || typeof responseId !== "string") {
      return NextResponse.json(
        { success: false, message: "A valid response ID is required." },
        { status: 400 }
      );
    }

    const { data: draft, error: fetchError } = await supabaseAdmin
      .from("automated_responses")
      .select("*")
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

    const recipient = "delivered@resend.dev";
    const subject = `[TEST] ${draft.subject || "SpiceFlow AI Response"}`;

    const resend = new Resend(process.env.RESEND_API_KEY);

    const { data: emailData, error: emailError } =
      await resend.emails.send({
        from: "SpiceFlow AI <onboarding@resend.dev>",
        to: [recipient],
        subject,
        text: draft.message,
      });

    if (emailError || !emailData?.id) {
      await supabaseAdmin.from("email_activity_logs").insert({
        response_id: draft.id,
        recipient,
        subject,
        provider: "Resend",
        email_type: "Test",
        status: "Failed",
        error_message: emailError?.message || "Resend did not return an email ID.",
      });

      return NextResponse.json(
        { success: false, message: "Resend could not send the test email." },
        { status: 502 }
      );
    }

    const { error: logError } = await supabaseAdmin
      .from("email_activity_logs")
      .insert({
        response_id: draft.id,
        recipient,
        subject,
        provider: "Resend",
        email_type: "Test",
        status: "Accepted",
        provider_email_id: emailData.id,
      });

    if (logError) {
      console.error("Email activity log error:", logError);
    }

    return NextResponse.json({
      success: true,
      message: "Test email accepted by Resend.",
      email_id: emailData.id,
      test_recipient: recipient,
      logged: !logError,
    });
  } catch (error) {
    console.error("Test email API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to process the test email." },
      { status: 500 }
    );
  }
}
