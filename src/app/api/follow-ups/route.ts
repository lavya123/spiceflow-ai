
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from("follow_ups")
      .select(`
        *,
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
          )
        )
      `)
      .order("scheduled_at", { ascending: true });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      followUps: data || [],
    });
  } catch (error) {
    console.error("Follow-ups GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load follow-ups." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { enquiry_id, scheduled_at, notes } = body;

    if (!enquiry_id || !scheduled_at) {
      return NextResponse.json(
        { success: false, message: "Enquiry and follow-up date are required." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("follow_ups")
      .insert({
        enquiry_id,
        scheduled_at,
        notes: notes || null,
        status: "Pending",
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: "Follow-up scheduled successfully.",
      followUp: data,
    });
  } catch (error) {
    console.error("Follow-ups POST error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to schedule follow-up." },
      { status: 500 }
    );
  }
}
