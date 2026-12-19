"use client";

import { useState } from "react";
import { Bell, Eye, Info, LogOut, Shield } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import { usePortal } from "@/components/portal/PortalContext";

export function SettingsView() {
  const { profile, signOut } = usePortal();
  const [visibleInSearch, setVisibleInSearch] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [groupInvites, setGroupInvites] = useState(true);

  return (
    <PortalShell
      title="Portal Settings"
      subtitle="Control roommate directory visibility and notification preferences (UI preview only)."
    >
      <div className="max-w-3xl space-y-5">
        <div className="flex items-start gap-2.5 rounded-2xl border border-purple-200 bg-purple-50/80 p-4 text-xs leading-relaxed text-purple-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
          <p>
            These toggles demonstrate the student portal settings interface.
            Settings are stored in local component state only and are not
            persisted to a backend server.
          </p>
        </div>

        <div className="divide-y divide-purple-100 rounded-2xl border border-purple-200/75 bg-white shadow-xs">
          <SettingToggle
            icon={<Eye className="h-4 w-4 text-purple-700" />}
            title="Show Profile in Find Roommates"
            description="Allow other hostel applicants for Fall 2026 to view your lifestyle summary."
            checked={visibleInSearch}
            onToggle={() => setVisibleInSearch((v) => !v)}
          />
          <SettingToggle
            icon={<Bell className="h-4 w-4 text-purple-700" />}
            title="Request Status Notifications"
            description="Receive university email alerts when a roommate pair request is updated."
            checked={emailAlerts}
            onToggle={() => setEmailAlerts((v) => !v)}
          />
          <SettingToggle
            icon={<Shield className="h-4 w-4 text-purple-700" />}
            title="Allow Roommate Group Invites"
            description="Let compatible applicants invite you to a Twin Sharing roommate group."
            checked={groupInvites}
            onToggle={() => setGroupInvites((v) => !v)}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-purple-200/75 bg-white p-5 shadow-xs">
          <div>
            <p className="text-sm font-bold text-slate-950">Account Session</p>
            <p className="mt-0.5 text-xs text-slate-600">
              Signed in as <span className="font-semibold">{profile.email || profile.name}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </PortalShell>
  );
}

function SettingToggle({
  icon,
  title,
  description,
  checked,
  onToggle,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 p-5">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-100">
          {icon}
        </div>
        <div>
          <p className="text-sm font-bold text-slate-950">{title}</p>
          <p className="mt-0.5 text-xs text-slate-600">{description}</p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
          checked ? "bg-purple-700" : "bg-slate-200"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
