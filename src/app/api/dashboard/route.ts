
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
        { success: false, message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    // Verify administrator email.
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const userEmail = user.email?.trim().toLowerCase();

    if (!adminEmail || !userEmail || userEmail !== adminEmail) {
      return NextResponse.json(
        { success: false, message: "Forbidden. Admin access required." },
        { status: 403 }
      );
    }

    const [
      enquiriesResult,
      customersResult,
      followUpsResult,
      leadsResult,
      productsResult,
      recentEnquiriesResult,
      emailActivityResult,
    ] = await Promise.all([
      supabaseAdmin
        .from("enquiries")
        .select("id", { count: "exact", head: true }),

      supabaseAdmin
        .from("customers")
        .select("id", { count: "exact", head: true }),

      supabaseAdmin
        .from("follow_ups")
        .select("id", { count: "exact", head: true })
        .eq("status", "Pending"),

      supabaseAdmin
        .from("lead_analysis")
        .select("lead_category"),

      supabaseAdmin
        .from("enquiries")
        .select("product_name"),

      supabaseAdmin
        .from("enquiries")
        .select(`
          id,
          product_name,
          quantity,
          quantity_unit,
          created_at,
          customers (
            full_name,
            company_name,
            email
          ),
          lead_analysis (
            lead_category,
            lead_score
          )
        `)
        .order("created_at", { ascending: false })
        .limit(5),

      supabaseAdmin
        .from("email_activity_logs")
        .select(`
          id,
          recipient,
          subject,
          status,
          email_type,
          created_at
        `)
        .order("created_at", { ascending: false })
        .limit(10),
    ]);

    const errors = [
      enquiriesResult.error,
      customersResult.error,
      followUpsResult.error,
      leadsResult.error,
      productsResult.error,
      recentEnquiriesResult.error,
      emailActivityResult.error,
    ].filter(Boolean);

    if (errors.length > 0) {
      console.error("Dashboard data errors:", errors);

      return NextResponse.json(
        {
          success: false,
          message: "Unable to load dashboard data.",
        },
        { status: 500 }
      );
    }

    const leads = leadsResult.data || [];

    const leadCounts = {
      Hot: leads.filter((lead) => lead.lead_category === "Hot").length,
      Warm: leads.filter((lead) => lead.lead_category === "Warm").length,
      Cold: leads.filter((lead) => lead.lead_category === "Cold").length,
    };

    const productCounts: Record<string, number> = {};

    for (const enquiry of productsResult.data || []) {
      const name = enquiry.product_name || "Other";
      productCounts[name] = (productCounts[name] || 0) + 1;
    }

    const topProducts = Object.entries(productCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const enquiryActivities = (recentEnquiriesResult.data || []).flatMap(
      (enquiry) => {
        const customer = Array.isArray(enquiry.customers)
          ? enquiry.customers[0]
          : enquiry.customers;

        const analysis = Array.isArray(enquiry.lead_analysis)
          ? enquiry.lead_analysis[0]
          : enquiry.lead_analysis;

        const customerName = customer?.full_name || "Unknown customer";
        const productName = enquiry.product_name || "Product enquiry";

        const events = [
          {
            id: `${enquiry.id}-enquiry`,
            type: "enquiry",
            title: "New enquiry received",
            detail: `${customerName} · ${enquiry.quantity} ${enquiry.quantity_unit} ${productName}`,
            status: "Received",
            created_at: enquiry.created_at,
          },
        ];

        if (analysis) {
          events.push({
            id: `${enquiry.id}-lead`,
            type: "lead",
            title: "Lead classified",
            detail: `${customerName} · ${analysis.lead_category} Lead · Score ${analysis.lead_score}/100`,
            status: analysis.lead_category,
            created_at: enquiry.created_at,
          });
        }

        return events;
      }
    );

    const emailActivities = (emailActivityResult.data || []).map((email) => ({
      id: email.id,
      type: "email",
      title:
        email.status === "Failed"
          ? "Email attempt failed"
          : "Test email accepted",
      detail: `${email.recipient} · ${email.subject || "No subject"}`,
      status: email.status,
      created_at: email.created_at,
    }));

    const recentActivities = [
      ...enquiryActivities,
      ...emailActivities,
    ]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      )
      .slice(0, 8);

    return NextResponse.json({
      success: true,

      stats: {
        totalEnquiries: enquiriesResult.count || 0,
        totalCustomers: customersResult.count || 0,
        pendingFollowUps: followUpsResult.count || 0,
        hotLeads: leadCounts.Hot,
      },

      leadCounts,
      topProducts,
      recentEnquiries: recentEnquiriesResult.data || [],
      recentActivities,
    });
  } catch (error) {
    console.error("Dashboard API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      { status: 500 }
    );
  }
}
