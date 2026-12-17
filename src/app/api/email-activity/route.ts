
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  try {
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
