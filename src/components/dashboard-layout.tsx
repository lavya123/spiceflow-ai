
"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  MessageSquareText,
  BrainCircuit,
  CalendarClock,
  ChartNoAxesCombined,
  Workflow,
  Settings,
  Mail,
  Leaf,
  Bell,
  Menu,
  X,
  ChevronDown,
  Package,
} from "lucide-react";

const navigation = [
  { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { name: "Enquiries", path: "/enquiries", icon: MessageSquareText },
  { name: "Customers", path: "/customers", icon: Users },
  { name: "Products", path: "/products", icon: Package },
  { name: "AI Lead Analysis", path: "/leads", icon: BrainCircuit },
  { name: "Follow-ups", path: "/follow-ups", icon: CalendarClock },
  { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
  { name: "Automation", path: "/responses", icon: Workflow },
  { name: "Email Activity", path: "/email-activity", icon: Mail },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenu, setMobileMenu] = useState(false);

  const currentPage =
    navigation.find((item) => item.path === pathname)?.name ||
    (pathname === "/settings" ? "Settings" : "Overview");

  function navigate(path: string) {
    setMobileMenu(false);
    router.push(path);
  }
  if (
  pathname === "/" ||
  pathname === "/new-enquiry" ||
  pathname === "/login"
) {
  return <>{children}</>;
}

  return (
    <div className="min-h-screen bg-[#f7f9f7]">
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#145c40] text-white">
              <Leaf size={23} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#164b36]">
                SpiceFlow <span className="text-emerald-600">AI</span>
              </h1>
              <p className="text-[10px] uppercase tracking-[2px] text-slate-400">
                Business Intelligence
              </p>
            </div>
          </div>

          <button
            onClick={() => setMobileMenu(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pt-7">
          <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[1.8px] text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.path;

              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[13px] font-medium transition ${
                    active
                      ? "bg-[#eaf3ed] text-[#145c40]"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={18} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-8 px-5">
          <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[1.8px] text-slate-400">
            Preferences
          </p>

          <button
            onClick={() => navigate("/settings")}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium transition ${
              pathname === "/settings"
                ? "bg-[#eaf3ed] text-[#145c40]"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Settings size={18} />
            Settings
          </button>
        </div>

        <div className="mt-auto p-5">
          <div className="rounded-xl bg-[#f0f6f1] p-4">
            <p className="text-xs font-semibold text-[#145c40]">
              System overview
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Your business workspace is ready for enquiries and lead management.
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-emerald-100">
              <div className="h-full w-full rounded-full bg-emerald-600" />
            </div>
            <p className="mt-2 text-[10px] text-slate-400">
              Live workspace · Supabase data
            </p>
          </div>

          <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#145c40] text-xs font-bold text-white">
              SA
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-800">
                SpiceFlow Admin
              </p>
              <p className="text-[10px] text-slate-400">Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="min-h-screen lg:ml-[260px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-[11px] text-slate-400">
                Workspace / {currentPage}
              </p>
              <h2 className="text-base font-bold text-slate-900">
                {currentPage}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              className="rounded-lg border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eaf3ed] text-xs font-bold text-[#145c40]">
                SA
              </div>
              <ChevronDown size={15} className="text-slate-400" />
            </div>
          </div>
        </header>

        {children}
      </div>
    </div>
  );
}
