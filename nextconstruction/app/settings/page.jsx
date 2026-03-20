"use client";

import { useState,useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion } from "framer-motion";
import {
  FaUser,
  FaBell,
  FaLock,
  FaPalette,
  FaSave,
  FaCamera,
} from "react-icons/fa";
import { toast } from "react-toastify";
import MainLayout from "@/components/layout/MainLayout";
import { updateUser } from "@/store/slices/authSlice";

const tabs = [
  { id: "profile", label: "Profile", icon: FaUser },
  { id: "notifications", label: "Notifications", icon: FaBell },
  { id: "security", label: "Security", icon: FaLock },
  { id: "appearance", label: "Appearance", icon: FaPalette },
];

export default function SettingsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState("profile");
  const [profileData, setProfileData] = useState({
    name: user?.fullName || `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "",
    email: user?.email || "",
    phone: user?.phone || "",
    role: user?.role || "User",
    department: "Management",
    bio: "Construction project manager with 10+ years of experience.",
  });

  const [mounted, setMounted] = useState(false);
  
    // Prevent hydration mismatch - user data comes from localStorage
    useEffect(() => {
      setMounted(true);
    }, []);
  // console.log("User data in settings page:", profileData);
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: true,
    projectUpdates: true,
    teamMessages: true,
    budgetAlerts: true,
    weeklyReports: false,
  });

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNotificationChange = (key) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveProfile = () => {
    dispatch(updateUser(profileData));
    toast.success("Profile updated successfully!");
  };

  const handleSaveNotifications = () => {
    toast.success("Notification preferences saved!");
  };
  

  return (
    <MainLayout>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-extrabold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-2">Manage your account preferences</p>
      </motion.div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <div className="lg:w-64">
          <div className="bg-white rounded-xl shadow border border-gray-200 p-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-left ${
                    activeTab === tab.id
                      ? "bg-indigo-600 text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Icon className={activeTab === tab.id ? "text-white" : "text-indigo-600"} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === "profile" && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl shadow border border-gray-200 p-6"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-6">
                Profile Settings
              </h2>

              {/* Avatar */}
              <div className="flex items-center gap-6 mb-8">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-3xl font-bold">
                    {mounted ? (profileData?.name?.charAt(0) || "U").toUpperCase() : null}
                  </div>
                  <button className="absolute bottom-0 right-0 w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-indigo-700 transition-colors">
                    <FaCamera className="text-sm" />
                  </button>
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">{mounted ? (profileData?.name) : "Unknown"}</h3>
                  <p className="text-gray-500">{mounted ? (profileData.role) : "Unknown"}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={mounted ? (profileData?.name) : "Unknown"}
                    onChange={handleProfileChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={mounted ? (profileData.email) : "Unknown"}
                    onChange={handleProfileChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone
                  </label>
                  <input
                    type="phone"
                    name="phone"
                    value={mounted ? (profileData.phone) : "Unknown"}
                    onChange={handleProfileChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Department
                  </label>
                  <select
                    name="department"
                    value={mounted ? (profileData.department) : "Unknown"}
                    onChange={handleProfileChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Management">Management</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Operations">Operations</option>
                    <option value="Quality">Quality</option>
                    <option value="Safety">Safety</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bio
                  </label>
                  <textarea
                    name="bio"
                    value={mounted ? (profileData.bio) : "Unknown"}
                    onChange={handleProfileChange}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleSaveProfile}
                  className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors"
                >
                  <FaSave /> Save Changes
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === "notifications" && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl shadow border border-gray-200 p-6"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-6">
                Notification Preferences
              </h2>

              <div className="space-y-6">
                {[
                  { key: "emailNotifications", label: "Email Notifications", desc: "Receive notifications via email" },
                  { key: "pushNotifications", label: "Push Notifications", desc: "Receive push notifications on your device" },
                  { key: "projectUpdates", label: "Project Updates", desc: "Get notified about project changes" },
                  { key: "teamMessages", label: "Team Messages", desc: "Receive team communication alerts" },
                  { key: "budgetAlerts", label: "Budget Alerts", desc: "Get notified when budgets exceed thresholds" },
                  { key: "weeklyReports", label: "Weekly Reports", desc: "Receive weekly summary reports" },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div>
                      <h4 className="font-semibold text-gray-800">{item.label}</h4>
                      <p className="text-sm text-gray-500">{item.desc}</p>
                    </div>
                    <button
                      onClick={() => handleNotificationChange(item.key)}
                      className={`relative w-12 h-6 rounded-full transition-colors ${
                        notifications[item.key] ? "bg-indigo-600" : "bg-gray-300"
                      }`}
                    >
                      <span
                        className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                          notifications[item.key] ? "translate-x-7" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleSaveNotifications}
                  className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors"
                >
                  <FaSave /> Save Preferences
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === "security" && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl shadow border border-gray-200 p-6"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-6">
                Security Settings
              </h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Enter current password"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Enter new password"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Confirm new password"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => toast.success("Password updated successfully!")}
                  className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors"
                >
                  <FaLock /> Update Password
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === "appearance" && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl shadow border border-gray-200 p-6"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-6">
                Appearance Settings
              </h2>

              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-gray-800 mb-4">Theme</h4>
                  <div className="flex gap-4">
                    <button className="flex-1 p-4 border-2 border-indigo-600 rounded-lg bg-white text-center">
                      <div className="w-full h-20 bg-gradient-to-br from-slate-50 to-blue-50 rounded mb-2" />
                      <span className="font-medium text-gray-800">Light</span>
                    </button>
                    <button className="flex-1 p-4 border-2 border-gray-200 rounded-lg bg-white text-center hover:border-gray-300 transition-colors">
                      <div className="w-full h-20 bg-gradient-to-br from-gray-900 to-gray-800 rounded mb-2" />
                      <span className="font-medium text-gray-800">Dark</span>
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-800 mb-4">Accent Color</h4>
                  <div className="flex gap-3">
                    {["bg-indigo-600", "bg-blue-600", "bg-green-600", "bg-purple-600", "bg-orange-600"].map((color, i) => (
                      <button
                        key={i}
                        className={`w-10 h-10 ${color} rounded-full ${i === 0 ? "ring-2 ring-offset-2 ring-indigo-600" : ""}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
