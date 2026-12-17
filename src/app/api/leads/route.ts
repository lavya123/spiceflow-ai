
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  try {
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
