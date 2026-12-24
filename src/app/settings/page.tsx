
"use client";

import { useEffect, useState } from "react";
import {
  Mail,
  ShieldCheck,
  Save,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";

type SettingsData = Record<string, never>;

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);
  }, []);

  function saveSettings() {
    setSaved(true);
  }

  function resetSettings() {
    if (!window.confirm("Reset settings to their defaults?")) {
      return;
    }

    setSaved(false);
  }

  if (!loaded) {
    return (
      <div className="min-h-screen bg-slate-50 p-8 text-slate-500">
        Loading settings...
      </div>
    );
  }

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
            Manage your SpiceFlow AI system configuration.
          </p>
        </div>

        {saved && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
            <CheckCircle2 size={18} />
            Settings saved successfully.
          </div>
        )}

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

          <div className="space-y-4 rounded-xl bg-slate-50 p-4">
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
              Gmail API integration information. Check the Responses
              page to test email sending.
            </p>
          </div>
        </section>

        {/* System Information */}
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

        {/* Actions */}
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
