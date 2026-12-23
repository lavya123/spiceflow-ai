
"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Bell,
  Mail,
  ShieldCheck,
  Save,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";

type SettingsData = {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  emailNotifications: boolean;
  leadNotifications: boolean;
  followUpNotifications: boolean;
  dailySummary: boolean;
};

const defaultSettings: SettingsData = {
  businessName: "SpiceFlow AI",
  businessEmail: "",
  businessPhone: "",
  businessAddress: "",
  emailNotifications: true,
  leadNotifications: true,
  followUpNotifications: true,
  dailySummary: false,
};

export default function SettingsPage() {
  const [settings, setSettings] =
    useState<SettingsData>(defaultSettings);

  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("spiceflow-settings");

      if (stored) {
        setSettings({
          ...defaultSettings,
          ...JSON.parse(stored),
        });
      }
    } catch {
      console.error("Unable to load saved settings.");
    } finally {
      setLoaded(true);
    }
  }, []);

  function updateField<K extends keyof SettingsData>(
    key: K,
    value: SettingsData[K]
  ) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSaved(false);
  }

  function saveSettings() {
    try {
      localStorage.setItem(
        "spiceflow-settings",
        JSON.stringify(settings)
      );

      setSaved(true);
    } catch {
      alert("Unable to save settings in this browser.");
    }
  }

  function resetSettings() {
    if (!window.confirm("Reset all settings to their defaults?")) {
      return;
    }

    setSettings(defaultSettings);
    localStorage.removeItem("spiceflow-settings");
    setSaved(false);
  }

  if (!loaded) {
    return (
      <div className="min-h-screen bg-slate-50 p-8 text-slate-500">
        Loading settings...
      </div>
    );
  }

  const sections = [
    {
      title: "Email notifications",
      description: "Receive email-related system notifications.",
      key: "emailNotifications" as const,
    },
    {
      title: "Lead notifications",
      description: "Get notified when a new lead is classified.",
      key: "leadNotifications" as const,
    },
    {
      title: "Follow-up reminders",
      description: "Receive reminders about pending follow-ups.",
      key: "followUpNotifications" as const,
    },
    {
      title: "Daily business summary",
      description: "Enable the daily summary preference.",
      key: "dailySummary" as const,
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 p-5 md:p-8">
      <div className="mx-auto max-w-5xl space-y-7">

        <div>
          <p className="mb-2 text-sm font-semibold text-emerald-700">
            WORKSPACE PREFERENCES
          </p>

          <h1 className="text-3xl font-bold text-slate-900">
            Settings
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your business profile and notification preferences.
          </p>
        </div>

        {saved && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
            <CheckCircle2 size={18} />
            Settings saved successfully in this browser.
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <Building2 size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Business Profile
              </h2>
              <p className="text-sm text-slate-500">
                Basic information about your business.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Business Name
              </label>
              <input
                value={settings.businessName}
                onChange={(e) =>
                  updateField("businessName", e.target.value)
                }
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
                placeholder="Enter business name"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Business Email
              </label>
              <input
                type="email"
                value={settings.businessEmail}
                onChange={(e) =>
                  updateField("businessEmail", e.target.value)
                }
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
                placeholder="business@example.com"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <input
                value={settings.businessPhone}
                onChange={(e) =>
                  updateField("businessPhone", e.target.value)
                }
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
                placeholder="Enter phone number"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Business Address
              </label>
              <input
                value={settings.businessAddress}
                onChange={(e) =>
                  updateField("businessAddress", e.target.value)
                }
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
                placeholder="Enter business address"
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
              <Bell size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Notification Preferences
              </h2>
              <p className="text-sm text-slate-500">
                Choose which notification preferences to enable.
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {sections.map((section) => (
              <div
                key={section.key}
                className="flex items-center justify-between gap-4 py-5"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {section.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {section.description}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={settings[section.key]}
                  onClick={() =>
                    updateField(
                      section.key,
                      !settings[section.key]
                    )
                  }
                  className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    settings[section.key]
                      ? "bg-emerald-700"
                      : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                      settings[section.key]
                        ? "left-6"
                        : "left-1"
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Gmail Configuration */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Mail size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Email Configuration
              </h2>
              <p className="text-sm text-slate-500">
                Gmail integration information.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-slate-600">
                Email Provider
              </span>
              <span className="font-semibold text-slate-900">
                Gmail API
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-slate-600">
                Connected Account
              </span>
              <span className="text-sm font-semibold text-emerald-700">
                spiceflowproject@gmail.com
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-slate-600">
                Integration
              </span>
              <span className="text-sm font-semibold text-emerald-700">
                Test email verified
              </span>
            </div>

            <p className="text-xs text-slate-500">
              Gmail API is connected. Test emails have been delivered
              successfully. Customer email sending remains restricted
              until the production safeguards are completed.
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-700">
              <ShieldCheck size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                System Information
              </h2>
              <p className="text-sm text-slate-500">
                Information about your SpiceFlow AI installation.
              </p>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Application</span>
              <span className="font-semibold text-slate-800">
                SpiceFlow AI
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Database</span>
              <span className="font-semibold text-emerald-700">
                Supabase
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Email provider</span>
              <span className="font-semibold text-slate-800">
                Gmail API
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Environment</span>
              <span className="font-semibold text-slate-800">
                Development
              </span>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap justify-between gap-3 pb-8">
          <button
            onClick={resetSettings}
            className="flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw size={16} />
            Reset Settings
          </button>

          <button
            onClick={saveSettings}
            className="flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
          >
            <Save size={17} />
            Save Settings
          </button>
        </div>

      </div>
    </main>
  );
}
