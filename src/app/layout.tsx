
import type { Metadata } from "next";
import "./globals.css";
import DashboardLayout from "@/components/dashboard-layout";

export const metadata: Metadata = {
  title: "SpiceFlow AI | Business Automation",
  description:
    "AI-powered sales, customer enquiry and business automation platform for spice manufacturers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <DashboardLayout>{children}</DashboardLayout>
      </body>
    </html>
  );
}
