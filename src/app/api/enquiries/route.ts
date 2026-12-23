
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { analyzeLead } from "@/lib/lead-scoring";
import { generateResponse } from "@/lib/response-generator";
import { analyzeLeadWithGemini } from "@/lib/ai-lead-analysis";
import { generateAIResponse } from "@/lib/ai-response-generator";

const CUSTOMER_TYPES = [
  "Retailer",
  "Wholesaler",
  "Distributor",
  "Manufacturer",
  "Other",
] as const;

export async function POST(request: Request) {
  try {
    let body: Record<string, unknown>;

    try {
      const parsed = await request.json();

      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return NextResponse.json(
          { success: false, message: "Invalid enquiry data." },
          { status: 400 }
        );
      }

      body = parsed as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request." },
        { status: 400 }
      );
    }

    const fullName = body.full_name;
    const companyName = body.company_name;
    const email = body.email;
    const phone = body.phone;
    const city = body.city;
    const state = body.state;
    const customerType = body.customer_type;
    const productName = body.product_name;
    const quantity = body.quantity;
    const quantityUnit = body.quantity_unit;
    const message = body.message;

    if (
      typeof fullName !== "string" ||
      !fullName.trim() ||
      typeof phone !== "string" ||
      !phone.trim() ||
      typeof productName !== "string" ||
      !productName.trim() ||
      typeof message !== "string" ||
      !message.trim() ||
      quantity === undefined ||
      quantity === null ||
      quantity === ""
    ) {
      return NextResponse.json(
        { success: false, message: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    const numericQuantity = Number(quantity);

    if (!Number.isFinite(numericQuantity) || numericQuantity <= 0) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid quantity greater than zero." },
        { status: 400 }
      );
    }

    if (
      customerType !== undefined &&
      !CUSTOMER_TYPES.includes(customerType as (typeof CUSTOMER_TYPES)[number])
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid customer type." },
        { status: 400 }
      );
    }

    if (
      typeof quantityUnit !== "string" ||
      !quantityUnit.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "A valid quantity unit is required." },
        { status: 400 }
      );
    }

    if (
      email !== undefined &&
      email !== null &&
      email !== "" &&
      (typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    ) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const optionalFields = [
      { value: companyName, max: 150, name: "Company name" },
      { value: city, max: 100, name: "City" },
      { value: state, max: 100, name: "State" },
    ];

    for (const field of optionalFields) {
      if (
        field.value !== undefined &&
        field.value !== null &&
        (typeof field.value !== "string" ||
          field.value.length > field.max)
      ) {
        return NextResponse.json(
          {
            success: false,
            message: `${field.name} is invalid or exceeds the allowed length.`,
          },
          { status: 400 }
        );
      }
    }

    if (
      fullName.trim().length > 150 ||
      phone.trim().length > 30 ||
      productName.trim().length > 150 ||
      message.trim().length > 5000 ||
      quantityUnit.trim().length > 30
    ) {
      return NextResponse.json(
        { success: false, message: "One or more fields exceed the allowed length." },
        { status: 400 }
      );
    }

    const safeCustomerType =
      typeof customerType === "string" ? customerType : "Other";

    // 1. Save customer.
    const { data: customer, error: customerError } = await supabaseAdmin
      .from("customers")
      .insert({
        full_name: fullName.trim(),
        company_name:
          typeof companyName === "string" ? companyName.trim() || null : null,
        email: typeof email === "string" ? email.trim() || null : null,
        phone: phone.trim(),
        city: typeof city === "string" ? city.trim() || null : null,
        state: typeof state === "string" ? state.trim() || null : null,
        customer_type: safeCustomerType,
      })
      .select()
      .single();

    if (customerError || !customer) {
      console.error("Customer save error:", customerError);

      return NextResponse.json(
        { success: false, message: "Unable to save customer information." },
        { status: 500 }
      );
    }

    // 2. Save enquiry.
    const { data: enquiry, error: enquiryError } = await supabaseAdmin
      .from("enquiries")
      .insert({
        customer_id: customer.id,
        product_name: productName.trim(),
        quantity: numericQuantity,
        quantity_unit: quantityUnit.trim(),
        message: message.trim(),
        status: "New",
      })
      .select()
      .single();

    if (enquiryError || !enquiry) {
      console.error("Enquiry save error:", enquiryError);

      return NextResponse.json(
        {
          success: false,
          message: "Unable to save enquiry. Please contact the factory.",
        },
        { status: 500 }
      );
    }

    // 3. Analyse lead using Gemini, with rule-based fallback.
    let analysis;
    let analysisSource = "Gemini AI";

    try {
      analysis = await analyzeLeadWithGemini({
        quantity: numericQuantity,
        quantity_unit: quantityUnit.trim(),
        customer_type: safeCustomerType,
        message: message.trim(),
        product_name: productName.trim(),
        company_name:
          typeof companyName === "string" ? companyName.trim() : "",
      });
    } catch (aiError) {
      console.error("Gemini lead analysis failed:", aiError);

      analysis = analyzeLead({
        quantity: numericQuantity,
        quantity_unit: quantityUnit.trim(),
        customer_type: safeCustomerType,
        message: message.trim(),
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

    if (analysisError) {
      console.error("Lead analysis save error:", analysisError);
    }

    // 4. Generate personalised response using Gemini.
    let responseDraft;
    let responseSource = "Gemini AI";

    try {
      responseDraft = await generateAIResponse({
        customerName: fullName.trim(),
        companyName:
          typeof companyName === "string" ? companyName.trim() : "",
        productName: productName.trim(),
        quantity: numericQuantity,
        quantityUnit: quantityUnit.trim(),
        leadCategory: analysis.lead_category,
        recommendedAction: analysis.recommended_action,
        customerMessage: message.trim(),
      });
    } catch (aiError) {
      console.error("Gemini response generation failed:", aiError);

      responseDraft = generateResponse({
        customerName: fullName.trim(),
        companyName:
          typeof companyName === "string" ? companyName.trim() : "",
        productName: productName.trim(),
        quantity: numericQuantity,
        quantityUnit: quantityUnit.trim(),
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
        recipient: typeof email === "string" ? email.trim() || null : null,
        subject: responseDraft.subject,
        message: responseDraft.message,
        status: "Draft",
      });

    if (responseError) {
      console.error("Response draft save error:", responseError);
    }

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
        message: "Unable to process your enquiry.",
      },
      { status: 500 }
    );
  }
}
