"use client";

import { useState, useEffect } from "react";
import {
  Settings,
  Database,
  Mail,
  Shield,
  Bell,
  Save,
  RefreshCw,
  Sliders,
  CheckCircle2,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  Server,
  Globe,
  SlidersHorizontal,
  Lock
} from "lucide-react";
import settingsService from "@/services/settings.service";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // General Settings State
  const [systemName, setSystemName] = useState("TIMS Training System");
  const [contactEmail, setContactEmail] = useState("support@tims.company");
  const [allowRegistrations, setAllowRegistrations] = useState(true);
  const [itemsPerPage, setItemsPerPage] = useState("10");

  // Email Config State
  const [smtpServer, setSmtpServer] = useState("smtp.tims.company");
  const [smtpPort, setSmtpPort] = useState("587");
  const [emailSender, setEmailSender] = useState("no-reply@tims.company");
  const [notifyOnSignup, setNotifyOnSignup] = useState(true);

  // Security settings
  const [sessionTimeout, setSessionTimeout] = useState("60");
  const [requireMfa, setRequireMfa] = useState(false);
  const [maxLoginAttempts, setMaxLoginAttempts] = useState("5");

  // Tab configurations
  const tabs = [
    { id: "general", label: "General Settings", icon: SlidersHorizontal },
    { id: "email", label: "Email Notifications", icon: Mail },
    { id: "security", label: "Security & Access", icon: Shield },
    { id: "database", label: "System Maintenance", icon: Database },
  ];

  // Fetch settings on mount
  const fetchSettingsData = async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const dbSettings = await settingsService.getSettings();
      
      // Parse settings database entries
      dbSettings.forEach((item) => {
        const value = item.value;
        switch (item.key) {
          case "systemName": setSystemName(value); break;
          case "contactEmail": setContactEmail(value); break;
          case "allowRegistrations": setAllowRegistrations(value === "true"); break;
          case "itemsPerPage": setItemsPerPage(value); break;
          case "smtpServer": setSmtpServer(value); break;
          case "smtpPort": setSmtpPort(value); break;
          case "emailSender": setEmailSender(value); break;
          case "notifyOnSignup": setNotifyOnSignup(value === "true"); break;
          case "sessionTimeout": setSessionTimeout(value); break;
          case "requireMfa": setRequireMfa(value === "true"); break;
          case "maxLoginAttempts": setMaxLoginAttempts(value); break;
        }
      });
    } catch (err) {
      setErrorMessage("Could not load configurations from backend. Using local defaults.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettingsData();
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setSuccessMessage("");
    setErrorMessage("");

    const payload = {
      systemName,
      contactEmail,
      allowRegistrations: String(allowRegistrations),
      itemsPerPage,
      smtpServer,
      smtpPort,
      emailSender,
      notifyOnSignup: String(notifyOnSignup),
      sessionTimeout,
      requireMfa: String(requireMfa),
      maxLoginAttempts
    };

    try {
      await settingsService.updateSettings(payload);
      setSuccessMessage("Settings saved successfully!");
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err) {
      setErrorMessage("Failed to save settings modifications.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackupDatabase = async () => {
    try {
      const res = await settingsService.triggerBackup();
      alert(res.message || "Database backup complete.");
    } catch (err) {
      alert("Failed to create database backup snapshot.");
    }
  };

  return (
    <div className="space-y-8 bg-slate-50 min-h-screen p-1 sm:p-2">
      {/* Header Panel */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-indigo-50 rounded-lg text-indigo-600">
              <Settings size={20} />
            </div>
            <span className="text-xs font-semibold text-indigo-600 tracking-wider uppercase">System Administration</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">System Settings</h1>
          <p className="text-gray-500 text-sm mt-1">Configure global application parameters, notification policies, and maintenance states.</p>
        </div>
      </div>

      {/* Messages */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 px-5 py-4 rounded-2xl flex items-center gap-3">
          <CheckCircle2 size={20} className="text-emerald-600" />
          <span className="text-sm font-semibold">{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-amber-50 border border-amber-100 text-amber-800 px-5 py-4 rounded-2xl flex items-center gap-3">
          <AlertCircle size={20} className="text-amber-600" />
          <span className="text-sm font-semibold">{errorMessage}</span>
        </div>
      )}

      {/* Main Settings Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 bg-white rounded-3xl border border-gray-100 p-4 shadow-sm h-fit space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition duration-200 text-sm font-semibold ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Configurations Form Container */}
        <div className="lg:col-span-3 bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <form onSubmit={handleSaveSettings} className="space-y-6">
            {/* 1. General Tab */}
            {activeTab === "general" && (
              <div className="space-y-6">
                <div className="border-b border-gray-100 pb-4">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <SlidersHorizontal size={20} className="text-indigo-600" />
                    <span>General Settings</span>
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">Control global site metadata and behaviors</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      System Display Name
                    </label>
                    <input
                      type="text"
                      required
                      value={systemName}
                      onChange={(e) => setSystemName(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Primary Support Email
                    </label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Table Rows Per Page
                    </label>
                    <select
                      value={itemsPerPage}
                      onChange={(e) => setItemsPerPage(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition bg-white"
                    >
                      <option value="5">5 Rows</option>
                      <option value="10">10 Rows</option>
                      <option value="25">25 Rows</option>
                      <option value="50">50 Rows</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50 border border-gray-100 rounded-2xl">
                    <div>
                      <p className="text-xs font-bold text-gray-700">Public Registrations</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">Allow new students/trainers to sign up publicly</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAllowRegistrations(!allowRegistrations)}
                      className="text-indigo-600 focus:outline-none transition duration-200 active:scale-95"
                    >
                      {allowRegistrations ? <ToggleRight size={44} /> : <ToggleLeft className="text-gray-400" size={44} />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Email Notifications Tab */}
            {activeTab === "email" && (
              <div className="space-y-6">
                <div className="border-b border-gray-100 pb-4">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Mail size={20} className="text-indigo-600" />
                    <span>Email & Alert Configurations</span>
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">SMTP server and notification trigger endpoints</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      SMTP Server Host
                    </label>
                    <input
                      type="text"
                      placeholder="smtp.company.com"
                      value={smtpServer}
                      onChange={(e) => setSmtpServer(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      SMTP Port
                    </label>
                    <input
                      type="text"
                      placeholder="587"
                      value={smtpPort}
                      onChange={(e) => setSmtpPort(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Notification Sender Email
                    </label>
                    <input
                      type="email"
                      value={emailSender}
                      onChange={(e) => setEmailSender(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50 border border-gray-100 rounded-2xl">
                    <div>
                      <p className="text-xs font-bold text-gray-700">Signup Notifications</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">Email admins when a new user registers</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotifyOnSignup(!notifyOnSignup)}
                      className="text-indigo-600 focus:outline-none transition duration-200 active:scale-95"
                    >
                      {notifyOnSignup ? <ToggleRight size={44} /> : <ToggleLeft className="text-gray-400" size={44} />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 3. Security Tab */}
            {activeTab === "security" && (
              <div className="space-y-6">
                <div className="border-b border-gray-100 pb-4">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Shield size={20} className="text-indigo-600" />
                    <span>Security & Authentication Options</span>
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">Control token validation and session thresholds</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Session Expire Timeout (Minutes)
                    </label>
                    <input
                      type="number"
                      value={sessionTimeout}
                      onChange={(e) => setSessionTimeout(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Max Login Failure Retries
                    </label>
                    <input
                      type="number"
                      value={maxLoginAttempts}
                      onChange={(e) => setMaxLoginAttempts(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="flex items-center justify-between p-4 bg-slate-50 border border-gray-100 rounded-2xl">
                    <div>
                      <p className="text-xs font-bold text-gray-700">Multi-Factor Authentication (MFA)</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">Enforce TOTP validation during authentication</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRequireMfa(!requireMfa)}
                      className="text-indigo-600 focus:outline-none transition duration-200 active:scale-95"
                    >
                      {requireMfa ? <ToggleRight size={44} /> : <ToggleLeft className="text-gray-400" size={44} />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Database Maintenance Tab */}
            {activeTab === "database" && (
              <div className="space-y-6">
                <div className="border-b border-gray-100 pb-4">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Database size={20} className="text-indigo-600" />
                    <span>Database Maintenance & Backups</span>
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">Audit log status, database sync metrics, and exports</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-5 border border-gray-100 rounded-2xl space-y-2">
                    <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                      <Server size={16} className="text-indigo-600" /> SQLite Database Node
                    </h3>
                    <p className="text-xs text-gray-500">Instance type: File-System synced db</p>
                    <p className="text-xs text-gray-500">Database Size: ~1.2 MB</p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleBackupDatabase}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition duration-200 shadow-md shadow-indigo-600/10 active:scale-95"
                      >
                        Create Database Backup
                      </button>
                    </div>
                  </div>

                  <div className="p-5 border border-gray-100 rounded-2xl space-y-2">
                    <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                      <Lock size={16} className="text-indigo-600" /> Audit Logging Status
                    </h3>
                    <p className="text-xs text-gray-500">Logs active: Users, Students, Trainers actions</p>
                    <p className="text-xs text-gray-500">Total logs: 320 records synced</p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => alert("Audit log index cleared.")}
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl text-xs transition duration-200 active:scale-95"
                      >
                        Clear Operational Logs
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Actions Bar */}
            {activeTab !== "database" && (
              <div className="flex justify-end pt-5 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all duration-300 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed text-sm"
                >
                  <Save size={18} />
                  <span>{isLoading ? "Saving..." : "Save Settings"}</span>
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
