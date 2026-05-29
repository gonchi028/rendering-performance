"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icons";

export function SettingsContent() {
  const [activeTab, setActiveTab] = useState("profile");

  const tabs = [
    { id: "profile", label: "Personal Profile" },
    { id: "notifications", label: "Notifications" },
    { id: "account", label: "Account" },
    { id: "email", label: "Email Settings" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
        <p className="text-gray-500 text-sm mt-1">Manage your account preferences</p>
      </div>

      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm rounded-md transition-colors ${
              activeTab === tab.id
                ? "bg-white text-gray-900 font-medium shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "profile" && <ProfileForm />}
      {activeTab === "notifications" && <NotificationsSettings />}
      {activeTab === "account" && <PlaceholderTab name="Account Details" />}
      {activeTab === "email" && <PlaceholderTab name="Email Settings" />}
    </div>
  );
}

function ProfileForm() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-2xl">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Personal Information</h3>
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
          <Icon name="user" className="w-8 h-8 text-gray-400" />
        </div>
        <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">Change photo</button>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
          <input
            type="text"
            defaultValue="John"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
          <input
            type="text"
            defaultValue="Doe"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            defaultValue="john.doe@example.com"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
          <textarea
            rows={3}
            defaultValue="Software developer passionate about React and performance."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
          />
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
          Cancel
        </button>
        <button className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors">
          Save Changes
        </button>
      </div>
    </div>
  );
}

function NotificationsSettings() {
  const rows = [
    { category: "General", items: ["Account updates", "New features", "Tips & tricks"] },
    { category: "Social", items: ["New followers", "Comments", "Mentions"] },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden max-w-2xl">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Notification Preferences</h3>
      </div>
      <table className="w-full">
        <thead>
          <tr className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wider">
            <th className="px-6 py-3 text-left">Type</th>
            <th className="px-6 py-3 text-center">Push</th>
            <th className="px-6 py-3 text-center">Email</th>
            <th className="px-6 py-3 text-center">SMS</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {rows.map((group) => (
            <>
              <tr key={group.category} className="bg-gray-50/50">
                <td colSpan={4} className="px-6 py-2 text-xs font-semibold text-gray-500 uppercase">
                  {group.category}
                </td>
              </tr>
              {group.items.map((item) => (
                <tr key={item}>
                  <td className="px-6 py-3 text-sm text-gray-700">{item}</td>
                  <td className="px-6 py-3 text-center">
                    <CheckboxCell defaultChecked />
                  </td>
                  <td className="px-6 py-3 text-center">
                    <CheckboxCell defaultChecked />
                  </td>
                  <td className="px-6 py-3 text-center">
                    <CheckboxCell />
                  </td>
                </tr>
              ))}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CheckboxCell({ defaultChecked = false }: { defaultChecked?: boolean }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={() => setChecked(!checked)}
      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
    />
  );
}

function PlaceholderTab({ name }: { name: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <p className="text-gray-500">{name} — coming soon</p>
    </div>
  );
}
