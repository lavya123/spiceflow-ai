
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { analyzeLead } from "@/lib/lead-scoring";
import { generateResponse } from "@/lib/response-generator";
import { analyzeLeadWithGemini } from "@/lib/ai-lead-analysis";
import { generateAIResponse } from "@/lib/ai-response-generator";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      full_name,
      company_name,
      email,
      phone,
      city,
      state,
      customer_type,
      product_name,
      quantity,
      quantity_unit,
      message,
    } = body;

    if (!full_name || !phone || !product_name || !quantity || !message) {
      return NextResponse.json(
        { success: false, message: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    // 1. Save customer
    const { data: customer, error: customerError } =
      await supabaseAdmin
        .from("customers")
        .insert({
          full_name,
          company_name: company_name || null,
          email: email || null,
          phone,
          city: city || null,
          state: state || null,
          customer_type: customer_type || "Other",
        })
        .select()
        .single();

    if (customerError || !customer) {
      throw new Error(customerError?.message || "Customer could not be saved.");
    }

    // 2. Save enquiry
    const { data: enquiry, error: enquiryError } =
      await supabaseAdmin
        .from("enquiries")
        .insert({
          customer_id: customer.id,
          product_name,
          quantity: Number(quantity),
          quantity_unit,
          message,
          status: "New",
        })
        .select()
        .single();

    if (enquiryError || !enquiry) {
      throw new Error(enquiryError?.message || "Enquiry could not be saved.");
    }

    // 3. Analyse lead using Gemini, with rule-based fallback
    let analysis;
    let analysisSource = "Gemini AI";

    try {
      analysis = await analyzeLeadWithGemini({
        quantity: Number(quantity),
        quantity_unit,
        customer_type: customer_type || "Other",
        message,
        product_name,
        company_name,
      });
    } catch (aiError) {
      console.error("Gemini lead analysis failed:", aiError);

      analysis = analyzeLead({
        quantity: Number(quantity),
        quantity_unit,
        customer_type: customer_type || "Other",
        message,
      });

      analysisSource = "Rule-based fallback";
    }

    const { error: analysisError } = await supabaseAdmin
      .from("lead_analysis")
      .insert({
        enquiry_id: enquiry.id,
        lead_score: analysis.lead_score,
        lead_category: analysis.lead_category,
        buying_intent: analysis.buying_intent,
        urgency: analysis.urgency,
        reasoning: analysis.reasoning,
        recommended_action: analysis.recommended_action,
      });

    // 4. Generate personalised response using Gemini
    let responseDraft;
    let responseSource = "Gemini AI";

    try {
      responseDraft = await generateAIResponse({
        customerName: full_name,
        companyName: company_name || "",
        productName: product_name,
        quantity: Number(quantity),
        quantityUnit: quantity_unit,
        leadCategory: analysis.lead_category,
        recommendedAction: analysis.recommended_action,
        customerMessage: message,
      });
    } catch (aiError) {
      console.error("Gemini response generation failed:", aiError);

      responseDraft = generateResponse({
        customerName: full_name,
        companyName: company_name || "",
        productName: product_name,
        quantity: Number(quantity),
        quantityUnit: quantity_unit,
        leadCategory: analysis.lead_category,
        recommendedAction: analysis.recommended_action,
      });

      responseSource = "Template fallback";
    }

    const { error: responseError } = await supabaseAdmin
      .from("automated_responses")
      .insert({
        enquiry_id: enquiry.id,
        channel: "Email",
        recipient: email || null,
        subject: responseDraft.subject,
        message: responseDraft.message,
        status: "Draft",
      });

    return NextResponse.json({
      success: true,
      message: "Enquiry saved successfully!",
      lead_score: analysis.lead_score,
      lead_category: analysis.lead_category,
      recommended_action: analysis.recommended_action,
      analysis_source: analysisSource,
      response_source: responseSource,
      analysis_saved: !analysisError,
      response_saved: !responseError,
      response_draft: responseDraft,
    });
  } catch (error) {
    console.error("Enquiry API error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong.",
      },
      { status: 500 }
    );
  }
}
