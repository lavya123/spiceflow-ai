
import { NextResponse, connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  await connection();

  try {
    const { data, error } = await supabaseAdmin
      .from("products")
      .select(
        "id, name, category, description, unit, min_order_quantity, is_active"
      )
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) {
      console.error("Public products GET error:", error);
      throw error;
    }

    return NextResponse.json({
      success: true,
      products: data || [],
    });
  } catch (error) {
    console.error("Unable to load public products:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve available products.",
      },
      { status: 500 }
    );
  }
}
