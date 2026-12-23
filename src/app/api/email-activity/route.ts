
import { NextResponse, connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  // Keep outside try/catch for Next.js dynamic rendering.
  await connection();

  try {
    // Verify user session.
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please log in.",
        },
        { status: 401 }
      );
    }

    // Verify administrator access.
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const userEmail = user.email?.trim().toLowerCase();

    if (!adminEmail || !userEmail || userEmail !== adminEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden. Admin access required.",
        },
        { status: 403 }
      );
    }

    // Fetch email activity.
    const { data, error } = await supabaseAdmin
      .from("email_activity_logs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Email activity fetch error:", error);

      return NextResponse.json(
        {
          success: false,
          message: "Unable to load email activity.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      activities: data || [],
    });
  } catch (error) {
    console.error("Email activity API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while loading email activity.",
      },
      { status: 500 }
    );
  }
}
