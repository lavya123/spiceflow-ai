
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function verifyAdmin() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      authorized: false,
      status: 401,
      message: "Unauthorized. Please log in.",
    };
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const userEmail = user.email?.trim().toLowerCase();

  if (!adminEmail || !userEmail || userEmail !== adminEmail) {
    return {
      authorized: false,
      status: 403,
      message: "Forbidden. Admin access required.",
    };
  }

  return { authorized: true, status: 200, message: "" };
}

export async function GET() {
  try {
    const auth = await verifyAdmin();

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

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
    const auth = await verifyAdmin();

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const body = await request.json();

    const { enquiry_id, scheduled_at, notes } = body;

    if (!enquiry_id || !scheduled_at) {
      return NextResponse.json(
        {
          success: false,
          message: "Enquiry and follow-up date are required.",
        },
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
