
import { gemini, GEMINI_MODEL } from "@/lib/gemini";
import type { LeadCategory } from "@/lib/lead-scoring";

interface LeadInput {
  customer_type?: string;
  quantity?: number;
  quantity_unit?: string;
  message?: string;
  product_name?: string;
  company_name?: string;
}

export interface LeadResult {
  lead_score: number;
  lead_category: LeadCategory;
  buying_intent: string;
  urgency: string;
  reasoning: string;
  recommended_action: string;
}

export async function analyzeLeadWithGemini(
  input: LeadInput
): Promise<LeadResult> {
  const prompt = `
You are an AI sales analyst for a spices manufacturing and distribution company.

Analyse this customer enquiry and return a lead assessment.

CUSTOMER DETAILS:
Customer type: ${input.customer_type || "Other"}
Company: ${input.company_name || "Not provided"}
Product: ${input.product_name || "Not provided"}
Quantity: ${input.quantity ?? "Not provided"} ${input.quantity_unit || ""}
Message: ${input.message || "Not provided"}

SCORING GUIDELINES:
- Score must be between 0 and 100.
- Hot: score from 70 to 100.
- Warm: score from 40 to 69.
- Cold: score from 0 to 39.
- Consider order quantity, customer type, buying intent, urgency and business requirements.
- Do not assume information that the customer has not provided.
- Explain the reasons for your assessment.
- Recommend a practical next sales action.

Return ONLY valid JSON with exactly these fields:
{
  "lead_score": 75,
  "lead_category": "Hot",
  "buying_intent": "Clear purchase interest",
  "urgency": "High",
  "reasoning": "Explanation of the assessment",
  "recommended_action": "Contact the customer and prepare a quotation."
}
`;

  const response = await gemini.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  const text = response.text;

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  const result = JSON.parse(text) as Partial<LeadResult>;

  const score = Number(result.lead_score);

  if (
    !Number.isFinite(score) ||
    !["Hot", "Warm", "Cold"].includes(result.lead_category || "") ||
    typeof result.buying_intent !== "string" ||
    typeof result.urgency !== "string" ||
    typeof result.reasoning !== "string" ||
    typeof result.recommended_action !== "string"
  ) {
    throw new Error("Gemini returned an invalid lead analysis.");
  }

  const leadScore = Math.max(0, Math.min(100, Math.round(score)));

  const expectedCategory: LeadCategory =
    leadScore >= 70 ? "Hot" : leadScore >= 40 ? "Warm" : "Cold";

  return {
    lead_score: leadScore,
    lead_category: expectedCategory,
    buying_intent: result.buying_intent,
    urgency: result.urgency,
    reasoning: result.reasoning,
    recommended_action: result.recommended_action,
  };
}
