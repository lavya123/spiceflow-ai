
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify admin authentication.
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
        { success: false, message: "Forbidden. Admin access required." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    const { status } = body;

    if (!["Pending", "Completed", "Cancelled"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid follow-up status." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("follow_ups")
      .update({
        status,
        completed_at:
          status === "Completed" ? new Date().toISOString() : null,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: "Follow-up status updated.",
      followUp: data,
    });
  } catch (error) {
    console.error("Follow-up PATCH error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update follow-up." },
      { status: 500 }
    );
  }
}
