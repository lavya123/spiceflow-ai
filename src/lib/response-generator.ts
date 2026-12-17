
interface ResponseInput {
  customerName: string;
  companyName?: string;
  productName: string;
  quantity: number;
  quantityUnit: string;
  leadCategory: "Hot" | "Warm" | "Cold";
  recommendedAction: string;
}

export function generateResponse(input: ResponseInput) {
  const {
    customerName,
    companyName,
    productName,
    quantity,
    quantityUnit,
    leadCategory,
    recommendedAction,
  } = input;

  const greeting = `Dear ${customerName},`;

  const company = companyName
    ? `Thank you for considering us for ${companyName}.`
    : "Thank you for contacting us.";

  let subject = "";
  let message = "";

  if (leadCategory === "Hot") {
    subject = `Priority Enquiry - ${productName}`;

    message = `${greeting}

${company}

We are pleased to receive your requirement for ${quantity} ${quantityUnit} of ${productName}.

Our sales team will prioritize your enquiry and assist you with product specifications, pricing, availability and delivery details.

We look forward to doing business with you.

Best Regards,
SpiceFlow AI Sales Team`;
  } else if (leadCategory === "Warm") {
    subject = `Product Information - ${productName}`;

    message = `${greeting}

${company}

Thank you for your interest in ${productName}.

We have received your requirement for ${quantity} ${quantityUnit}.

We would be happy to share product specifications, packaging options and pricing information to help you make an informed decision.

Please let us know if you have any additional requirements.

Best Regards,
SpiceFlow AI Sales Team`;
  } else {
    subject = `Discover Our Spice Products`;

    message = `${greeting}

${company}

Thank you for showing interest in our spice products.

We offer a range of quality spices, including ${productName}.

We would be happy to introduce our product range and help you understand our available options.

Please feel free to contact us whenever you have a requirement.

Best Regards,
SpiceFlow AI Sales Team`;
  }

  return {
    subject,
    message,
    channel: "Email",
    status: "Draft",
    recommendedAction,
  };
}
