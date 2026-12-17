
// import { NextResponse } from "next/server";
// import { supabaseAdmin } from "@/lib/supabase/admin";

// export async function GET() {
//   try {
//     const { data, error } = await supabaseAdmin
//       .from("automated_responses")
//       .select("*")
//       .order("created_at", { ascending: false });

//     if (error) {
//       throw error;
//     }

//     return NextResponse.json({
//       success: true,
//       responses: data || [],
//     });
//   } catch (error) {
//     console.error("Responses API error:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Unable to retrieve automated responses.",
//       },
//       { status: 500 }
//     );
//   }
// }

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  try {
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
