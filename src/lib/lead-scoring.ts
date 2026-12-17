
export type LeadCategory = "Hot" | "Warm" | "Cold";

interface LeadInput {
  customer_type?: string;
  quantity?: number;
  quantity_unit?: string;
  message?: string;
}

interface LeadResult {
  lead_score: number;
  lead_category: LeadCategory;
  buying_intent: string;
  urgency: string;
  reasoning: string;
  recommended_action: string;
}

export function analyzeLead(input: LeadInput): LeadResult {
  let score = 0;
  const reasons: string[] = [];

  const message = (input.message || "").toLowerCase();
  const customerType = input.customer_type || "Retailer";

  // 1. Evaluate order quantity
  let quantity = Number(input.quantity) || 0;

  if (input.quantity_unit === "ton") quantity *= 1000;
  if (input.quantity_unit === "g") quantity /= 1000;

  if (quantity >= 500) {
    score += 30;
    reasons.push("Large order quantity");
  } else if (quantity >= 100) {
    score += 25;
    reasons.push("Substantial order quantity");
  } else if (quantity >= 25) {
    score += 15;
    reasons.push("Moderate order quantity");
  } else if (quantity > 0) {
    score += 5;
    reasons.push("Small order quantity");
  }

  // 2. Evaluate customer type
  if (customerType === "Distributor") {
    score += 20;
    reasons.push("Distributor customer");
  } else if (customerType === "Wholesaler") {
    score += 18;
    reasons.push("Wholesale customer");
  } else if (customerType === "Manufacturer") {
    score += 15;
    reasons.push("Manufacturing business");
  } else if (customerType === "Retailer") {
    score += 10;
    reasons.push("Retail business");
  }

  // 3. Detect buying intent
  const intentKeywords = [
    "bulk order",
    "bulk purchase",
    "quotation",
    "quote",
    "price list",
    "purchase",
    "buy",
    "order",
    "sample",
    "supply",
    "supplier",
  ];

  const hasBuyingIntent = intentKeywords.some(
    (word) => message.includes(word)
  );

  if (hasBuyingIntent) {
    score += 20;
    reasons.push("Purchase-related language detected");
  }

  // 4. Detect urgency
  const urgencyKeywords = [
    "urgent",
    "immediately",
    "as soon as possible",
    "today",
    "tomorrow",
    "this week",
    "asap",
  ];

  const isUrgent = urgencyKeywords.some(
    (word) => message.includes(word)
  );

  if (isUrgent) {
    score += 20;
    reasons.push("Urgent requirement detected");
  }

  // 5. Detect detailed business requirements
  const detailKeywords = [
    "packaging",
    "delivery",
    "quality",
    "certification",
    "sample",
    "specification",
  ];

  const hasDetailedRequirements = detailKeywords.some(
    (word) => message.includes(word)
  );

  if (hasDetailedRequirements) {
    score += 10;
    reasons.push("Specific product requirements provided");
  }

  // Keep score between 0 and 100
  score = Math.min(score, 100);

  // 6. Categorize lead
  let category: LeadCategory;
  let urgency: string;
  let recommendedAction: string;
  let buyingIntent: string;

  if (score >= 70) {
    category = "Hot";
    urgency = isUrgent ? "High" : "Medium";
    recommendedAction =
      "Contact immediately and prepare a quotation.";
  } else if (score >= 40) {
    category = "Warm";
    urgency = isUrgent ? "High" : "Medium";
    recommendedAction =
      "Follow up, understand requirements and share product details.";
  } else {
    category = "Cold";
    urgency = "Low";
    recommendedAction =
      "Send product catalogue and nurture the customer relationship.";
  }

  buyingIntent = hasBuyingIntent
    ? "Purchase interest detected"
    : "Purchase interest not clearly established";

  return {
    lead_score: score,
    lead_category: category,
    buying_intent: buyingIntent,
    urgency,
    reasoning: reasons.length
      ? reasons.join("; ")
      : "Limited buying information available.",
    recommended_action: recommendedAction,
  };
}
