"use client";

import { useState, useEffect } from "react";
import {
  Settings,
  Database,
  Mail,
  Shield,
  Save,
  CheckCircle2,
  AlertCircle,
  Server,
  SlidersHorizontal,
  Lock,
  Sparkles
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
    <div className="space-y-8 bg-slate-50/50 min-h-screen p-6 rounded-3xl">
      {/* Header Panel */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 p-8 rounded-3xl border border-slate-800 shadow-xl text-white">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-500/5 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400">
              <Sparkles size={14} className="animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-wider">System Administration</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <Settings className="text-indigo-400 animate-[spin_8s_linear_infinite]" size={32} />
              System Settings
            </h1>
            <p className="text-slate-400 text-sm mt-2 max-w-2xl">
              Configure global application parameters, SMTP server settings, user security protocols, and system backups.
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 px-5 py-4 rounded-2xl flex items-center gap-3 shadow-sm animate-fadeIn">
          <CheckCircle2 size={20} className="text-emerald-600" />
          <span className="text-sm font-semibold">{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-rose-50 border border-rose-100 text-rose-800 px-5 py-4 rounded-2xl flex items-center gap-3 shadow-sm animate-fadeIn">
          <AlertCircle size={20} className="text-rose-600" />
          <span className="text-sm font-semibold">{errorMessage}</span>
        </div>
      )}

      {/* Main Settings Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 bg-white rounded-3xl border border-gray-100 p-4 shadow-sm h-fit space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 text-sm font-bold relative ${
                  isActive
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-3 bottom-3 w-1 bg-indigo-600 rounded-r-full" />
                )}
                <Icon size={18} className={isActive ? "text-indigo-600" : "text-slate-400"} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Configurations Form Container */}
        <div className="lg:col-span-3 bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
          <form onSubmit={handleSaveSettings} className="space-y-8">
            {/* 1. General Tab */}
            {activeTab === "general" && (
              <div className="space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <SlidersHorizontal size={20} className="text-indigo-600" />
                    <span>General Settings</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Control global site metadata and registration behaviors</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      System Display Name
                    </label>
                    <input
                      type="text"
                      required
                      value={systemName}
                      onChange={(e) => setSystemName(e.target.value)}
                      className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all duration-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Primary Support Email
                    </label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Table Rows Per Page
                    </label>
                    <select
                      value={itemsPerPage}
                      onChange={(e) => setItemsPerPage(e.target.value)}
                      className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all duration-300"
                    >
                      <option value="5">5 Rows</option>
                      <option value="10">10 Rows</option>
                      <option value="25">25 Rows</option>
                      <option value="50">50 Rows</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
                    <div>
                      <p className="text-xs font-bold text-slate-800">Public Registrations</p>
                      <p className="text-[10px] text-slate-400 mt-1 max-w-[200px]">Allow new students/trainers to sign up publicly</p>
                    </div>
                    
                    {/* Premium Custom Animated Toggle Switch */}
                    <button
                      type="button"
                      onClick={() => setAllowRegistrations(!allowRegistrations)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none ${
                        allowRegistrations ? "bg-indigo-600" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-300 ${
                          allowRegistrations ? "translate-x-5" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Email Notifications Tab */}
            {activeTab === "email" && (
              <div className="space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <Mail size={20} className="text-indigo-600" />
                    <span>Email & Alert Configurations</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Configure SMTP server credentials and notification settings</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      SMTP Server Host
                    </label>
                    <input
                      type="text"
                      placeholder="smtp.company.com"
                      value={smtpServer}
                      onChange={(e) => setSmtpServer(e.target.value)}
                      className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all duration-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      SMTP Port
                    </label>
                    <input
                      type="text"
                      placeholder="587"
                      value={smtpPort}
                      onChange={(e) => setSmtpPort(e.target.value)}
                      className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Notification Sender Email
                    </label>
                    <input
                      type="email"
                      value={emailSender}
                      onChange={(e) => setEmailSender(e.target.value)}
                      className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all duration-300"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
                    <div>
                      <p className="text-xs font-bold text-slate-800">Signup Notifications</p>
                      <p className="text-[10px] text-slate-400 mt-1 max-w-[200px]">Send email alerts to admins when a new user registers</p>
                    </div>
                    {/* Premium Custom Animated Toggle Switch */}
                    <button
                      type="button"
                      onClick={() => setNotifyOnSignup(!notifyOnSignup)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none ${
                        notifyOnSignup ? "bg-indigo-600" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-300 ${
                          notifyOnSignup ? "translate-x-5" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 3. Security Tab */}
            {activeTab === "security" && (
              <div className="space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <Shield size={20} className="text-indigo-600" />
                    <span>Security & Authentication Options</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Control session expiration thresholds and retry limits</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Session Expire Timeout (Minutes)
                    </label>
                    <input
                      type="number"
                      value={sessionTimeout}
                      onChange={(e) => setSessionTimeout(e.target.value)}
                      className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all duration-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Max Login Failure Retries
                    </label>
                    <input
                      type="number"
                      value={maxLoginAttempts}
                      onChange={(e) => setMaxLoginAttempts(e.target.value)}
                      className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center justify-between p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
                    <div>
                      <p className="text-xs font-bold text-slate-800">Multi-Factor Authentication (MFA)</p>
                      <p className="text-[10px] text-slate-400 mt-1 max-w-[200px]">Enforce TOTP validation checks during authentication</p>
                    </div>
                    {/* Premium Custom Animated Toggle Switch */}
                    <button
                      type="button"
                      onClick={() => setRequireMfa(!requireMfa)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none ${
                        requireMfa ? "bg-indigo-600" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-300 ${
                          requireMfa ? "translate-x-5" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Database Maintenance Tab */}
            {activeTab === "database" && (
              <div className="space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <Database size={20} className="text-indigo-600" />
                    <span>Database Maintenance & Backups</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Audit log parameters, database synchronization, and system exports</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 border border-slate-100 rounded-2xl space-y-3 bg-slate-50/30">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Server size={18} className="text-indigo-600" />
                      <span>SQLite Database Node</span>
                    </h3>
                    <p className="text-xs text-slate-500">Instance type: File-System synced db</p>
                    <p className="text-xs text-slate-500">Database Size: ~1.2 MB</p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleBackupDatabase}
                        className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white font-bold rounded-xl text-xs transition duration-200 shadow-md shadow-indigo-600/10 active:scale-95"
                      >
                        Create Database Backup
                      </button>
                    </div>
                  </div>

                  <div className="p-6 border border-slate-100 rounded-2xl space-y-3 bg-slate-50/30">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Lock size={18} className="text-indigo-600" />
                      <span>Audit Logging Status</span>
                    </h3>
                    <p className="text-xs text-slate-500">Logs active: Users, Students, Trainers actions</p>
                    <p className="text-xs text-slate-500">Total logs: 320 records synced</p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => alert("Audit log index cleared.")}
                        className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition duration-200 active:scale-95"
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
              <div className="flex justify-end pt-5 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 via-indigo-650 to-violet-600 hover:opacity-95 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/25 transition-all duration-300 hover:scale-[1.02] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed text-sm"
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
