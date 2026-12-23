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
      .from("automated_responses")
      .select(`
        id,
        enquiry_id,
        channel,
        recipient,
        subject,
        message,
        status,
        sent_at,
        created_at,
        enquiries (
          id,
          product_name,
          quantity,
          quantity_unit,
          customers (
            full_name,
            company_name,
            email,
            phone
          ),
          lead_analysis (
            lead_category,
            lead_score
          )
        )
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      responses: data || [],
    });
  } catch (error) {
    console.error("Responses API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve automated responses.",
      },
      { status: 500 }
    );
  }
}
