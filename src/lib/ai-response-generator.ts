
import { gemini, GEMINI_MODEL } from "@/lib/gemini";

interface AIResponseInput {
  customerName: string;
  companyName?: string;
  productName: string;
  quantity: number;
  quantityUnit: string;
  leadCategory: "Hot" | "Warm" | "Cold";
  recommendedAction: string;
  customerMessage: string;
}

interface AIResponseResult {
  subject: string;
  message: string;
}

export async function generateAIResponse(
  input: AIResponseInput
): Promise<AIResponseResult> {
  const prompt = `
You are a professional sales representative for SpiceFlow AI,
a spices manufacturing and distribution business.

Create a personalised and professional customer email draft.

CUSTOMER:
Name: ${input.customerName}
Company: ${input.companyName || "Not provided"}
Product: ${input.productName}
Quantity: ${input.quantity} ${input.quantityUnit}
Lead category: ${input.leadCategory}
Original enquiry: ${input.customerMessage}

Recommended sales action:
${input.recommendedAction}

RULES:
1. Address the customer by name.
2. Be polite, professional and natural.
3. Acknowledge their actual product and quantity requirement.
4. Personalise the response to their enquiry.
5. Never claim that a quotation, catalogue, price list, specification sheet or other document is attached or included unless the input explicitly confirms it.
6. Do not invent prices, discounts, certifications, stock availability, delivery dates or business commitments.
7. Do not claim that an order has been confirmed.
8. If the customer requests a quotation, say that the sales team will review the requirement and share one separately.
9. Keep the email concise.
10. End with "Best Regards, SpiceFlow AI Sales Team".
11. Never claim that an enquiry has been forwarded, escalated, reviewed, approved, or processed by a team unless the application has actually performed that action.

Return ONLY valid JSON:
{
  "subject": "Email subject",
  "message": "Complete email body"
}
`;

  const response = await gemini.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  if (!response.text) {
    throw new Error("Gemini returned an empty email response.");
  }

  const result = JSON.parse(response.text) as Partial<AIResponseResult>;

  if (
    typeof result.subject !== "string" ||
    !result.subject.trim() ||
    typeof result.message !== "string" ||
    !result.message.trim()
  ) {
    throw new Error("Gemini returned an invalid email draft.");
  }

  return {
    subject: result.subject.trim(),
    message: result.message.trim(),
  };
}
