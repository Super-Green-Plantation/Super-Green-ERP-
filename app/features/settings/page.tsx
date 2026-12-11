"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import Heading from "@/app/components/Heading";
import { getCommissionSettings, saveCommissionSettings } from "./action";

type SettingsValues = { lowRate: string; highRate: string; commissionThreshold: string };

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsValues>({ lowRate: "7.00", highRate: "10.00", commissionThreshold: "500000.00" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getCommissionSettings()
      .then((value) => setSettings({
        lowRate: value.lowRate.toFixed(2),
        highRate: value.highRate.toFixed(2),
        commissionThreshold: value.commissionThreshold.toFixed(2),
      }))
      .catch(() => toast.error("Could not load settings"));
  }, []);

  async function save() {
    setSaving(true);
    try {
      await saveCommissionSettings(Number(settings.lowRate), Number(settings.highRate), Number(settings.commissionThreshold));
      toast.success("Commission settings saved");
    } catch {
      toast.error("Could not save commission settings. Rates and target must have at most two decimal places.");
    } finally {
      setSaving(false);
    }
  }

  const fields = [
    { key: "lowRate", label: "Rate below threshold", min: "0", max: "100", suffix: "%" },
    { key: "highRate", label: "Rate at or above threshold", min: "0", max: "100", suffix: "%" },
    { key: "commissionThreshold", label: "Commission threshold amount", min: "0.01", max: "9999999999.99", suffix: "LKR" },
  ] as const;

  return (
    <div className="min-h-screen w-full bg-background">
      <main className="space-y-5 px-3 pb-8 pt-4 sm:px-5 lg:px-7">
        <div>
          <Heading>Settings</Heading>
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Configure payroll and commission values</p>
        </div>
        <section className="max-w-2xl rounded-xl border border-border bg-card p-5">
          <h2 className="font-bold">Commission rates</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Applied to probation commissions and HO management personal commissions. The high rate applies when volume reaches the commission threshold.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {fields.map(({ key, label, min, max, suffix }) => (
              <label key={key} className="text-sm font-medium">
                {label}
                <div className="mt-1 flex items-center gap-2">
                  <input
                    aria-label={label}
                    type="number"
                    min={min}
                    max={max}
                    step="0.01"
                    value={settings[key]}
                    onChange={(event) => setSettings({ ...settings, [key]: event.target.value })}
                    className="w-full rounded-md border border-input bg-background px-3 py-2"
                  />
                  <span>{suffix}</span>
                </div>
              </label>
            ))}
          </div>
          <button
            disabled={saving}
            onClick={save}
            className="mt-5 rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save settings"}
          </button>
        </section>
      </main>
    </div>
  );
}
