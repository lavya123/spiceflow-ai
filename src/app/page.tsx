
import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  ChartNoAxesCombined,
  CheckCircle2,
  Leaf,
  Mail,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: MessageSquareText,
    title: "Easy Enquiry Submission",
    description:
      "Submit your spice product requirements through a simple enquiry form.",
  },
  {
    icon: BrainCircuit,
    title: "AI-Powered Analysis",
    description:
      "AI analyses customer enquiries and categorises leads by buying intent.",
  },
  {
    icon: Mail,
    title: "Smart Email Responses",
    description:
      "Generate personalised email responses for customer enquiries.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Business Insights",
    description:
      "Help administrators understand enquiries, customers and product demand.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* Navigation */}
      <header className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#145c40] text-white">
              <Leaf size={23} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                SpiceFlow <span className="text-[#168354]">AI</span>
              </h1>
              <p className="text-[9px] font-semibold uppercase tracking-[2px] text-slate-400">
                Business Automation
              </p>
            </div>
          </Link>

          <nav className="flex items-center gap-3 sm:gap-5">
            <Link
              href="/login"
              className="hidden text-sm font-medium text-slate-600 transition hover:text-[#145c40] sm:block"
            >
              Admin Login
            </Link>

            <Link
              href="/new-enquiry"
              className="inline-flex items-center gap-2 rounded-lg bg-[#145c40] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#104a33]"
            >
              New Enquiry
              <ArrowRight size={16} />
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-2 lg:px-10">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-[#145c40]">
              <Sparkles size={14} />
              Intelligent Business Enquiry Management
            </div>

            <h2 className="text-4xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Smarter Enquiries.
              <span className="block text-[#168354]">
                Better Business.
              </span>
            </h2>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-500 sm:text-lg">
              Welcome to SpiceFlow AI. A smarter way to manage spice product
              enquiries, understand customer requirements and streamline
              business communication with artificial intelligence.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/new-enquiry"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#145c40] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#104a33]"
              >
                Submit Your Enquiry
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-[#145c40] hover:text-[#145c40]"
              >
                <ShieldCheck size={17} />
                Admin Login
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-500">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#168354]" />
                Simple enquiry process
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#168354]" />
                AI-powered analysis
              </span>
            </div>
          </div>

          {/* Minimal visual */}
          <div className="relative">
            <div className="rounded-3xl border border-slate-100 bg-[#f8faf8] p-5 sm:p-8">
              <div className="flex items-center justify-between border-b border-slate-200 pb-5">
                <div>
                  <p className="text-xs font-semibold text-slate-400">
                    SPICEFLOW AI
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">
                    Intelligent Workflow
                  </h3>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e6f2e9] text-[#145c40]">
                  <BrainCircuit size={23} />
                </div>
              </div>

              <div className="mt-7 space-y-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                      <MessageSquareText size={19} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Customer Enquiry
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Product and quantity requirements
                      </p>
                    </div>
                    <CheckCircle2 className="ml-auto text-[#168354]" size={19} />
                  </div>
                </div>

                <div className="flex justify-center">
                  <ArrowRight className="rotate-90 text-slate-300" size={19} />
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-700">
                      <BrainCircuit size={19} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Gemini AI Analysis
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Lead scoring and classification
                      </p>
                    </div>
                    <CheckCircle2 className="ml-auto text-[#168354]" size={19} />
                  </div>
                </div>

                <div className="flex justify-center">
                  <ArrowRight className="rotate-90 text-slate-300" size={19} />
                </div>

                <div className="rounded-xl border border-[#d7eadd] bg-[#edf6ef] p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#145c40]">
                      <Mail size={19} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#145c40]">
                        Personalised Response
                      </p>
                      <p className="mt-1 text-xs text-[#64806d]">
                        AI-generated email draft
                      </p>
                    </div>
                    <CheckCircle2 className="ml-auto text-[#168354]" size={19} />
                  </div>
                </div>
              </div>

              <p className="mt-6 text-center text-[10px] font-medium uppercase tracking-[2px] text-slate-400">
                Enquiry · Intelligence · Communication
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-slate-100 bg-[#fafcfb]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[2px] text-[#168354]">
              OUR PLATFORM
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything starts with a smarter workflow.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500">
              An integrated platform designed to simplify enquiry handling
              and support informed business decisions.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#eaf3ed] text-[#145c40]">
                    <Icon size={21} />
                  </div>

                  <h3 className="mt-5 text-sm font-bold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-xs leading-6 text-slate-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-white px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-5xl rounded-2xl bg-[#145c40] px-6 py-12 text-center sm:px-12">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Have a spice product requirement?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-emerald-100">
            Share your requirements with us through our enquiry form.
            Provide your product details and let SpiceFlow AI organise
            your enquiry.
          </p>

          <Link
            href="/new-enquiry"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-semibold text-[#145c40] transition hover:bg-emerald-50"
          >
            Submit New Enquiry
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-7 sm:flex-row sm:px-8 lg:px-10">
          <div className="flex items-center gap-2">
            <Leaf size={18} className="text-[#145c40]" />
            <span className="text-sm font-bold text-slate-800">
              SpiceFlow AI
            </span>
          </div>

          <p className="text-center text-xs text-slate-400">
            Intelligent enquiry management for the spice business.
          </p>

          <Link
            href="/login"
            className="text-xs font-semibold text-slate-500 transition hover:text-[#145c40]"
          >
            Administrator Access
          </Link>
        </div>
      </footer>
    </main>
  );
}
