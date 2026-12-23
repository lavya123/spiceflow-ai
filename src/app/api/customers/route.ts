
import { NextResponse, connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  // Keep outside try/catch for Next.js dynamic rendering.
  await connection();

  try {
    // Verify the current user's session.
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

    // Fetch customer records only after authorisation.
    const { data, error } = await supabaseAdmin
      .from("customers")
      .select(`
        id,
        full_name,
        company_name,
        email,
        phone,
        city,
        state,
        customer_type,
        created_at,
        enquiries (
          id,
          product_name,
          quantity,
          quantity_unit,
          message,
          status,
          created_at,
          lead_analysis (
            lead_score,
            lead_category
          )
        )
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      customers: data || [],
    });
  } catch (error) {
    console.error("Customers API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load customers.",
      },
      { status: 500 }
    );
  }
}
