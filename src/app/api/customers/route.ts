
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  try {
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
