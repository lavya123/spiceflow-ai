
import { NextResponse, connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  // Keep outside try/catch for Next.js dynamic rendering.
  await connection();

  try {
    // Verify authenticated user.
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

    const { data, error } = await supabaseAdmin
      .from("enquiries")
      .select(`
        *,
        customers (
          full_name,
          company_name,
          email,
          phone,
          city,
          customer_type
        ),
        lead_analysis (
          lead_score,
          lead_category,
          buying_intent,
          urgency,
          reasoning,
          recommended_action
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      leads: data || [],
    });
  } catch (error) {
    console.error("Leads API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load leads.",
      },
      { status: 500 }
    );
  }
}
