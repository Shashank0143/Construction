"use client";

import { useState, useCallback, useMemo, memo } from "react";
import { useSelector } from "react-redux";
import { FaFolderOpen, FaLock, FaSitemap } from "react-icons/fa";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import {
  PlanningAndScheduling,
  TechnicalAndBOQ,
  CollaborationAndWorkflow,
  ReportsAnalytics,
  SubcontractManagement,
  BOQModal,
} from "@/components/projects";

// Move static data outside component to prevent recreation
const TABS = [
  { id: "planning", name: "Roadmap & WBS" },
  { id: "technical", name: "Design & Materials" },
  { id: "collaboration", name: "Team & Workflow" },
  { id: "reports", name: "Reports & Analytics" },
  { id: "subcontract", name: "Subcontract Management" },
];

function ProjectManagementPage() {
  const { activeProject } = useSelector((state) => state.projects);
  const { departments } = useSelector((state) => state.departments);
  const { user } = useSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState("planning");
  const [activeDepartment, setActiveDepartment] = useState("");
  const [showBOQModal, setShowBOQModal] = useState(false);

  const role = user?.role?.toUpperCase();
  const canChangeDepartment = role === "ADMIN" || role === "SUPERADMIN" || role === "MANAGER";

  // Memoize handlers to prevent unnecessary re-renders
  const handleOpenBOQModal = useCallback(() => {
    setShowBOQModal(true);
  }, []);

  const handleCloseBOQModal = useCallback(() => {
    setShowBOQModal(false);
  }, []);

  const handleTabChange = useCallback((tabId) => {
    setActiveTab(tabId);
  }, []);

  const handleDepartmentChange = useCallback((e) => {
    setActiveDepartment(e.target.value);
  }, []);

  // Memoize rendered content to prevent unnecessary re-renders
  const renderedContent = useMemo(() => {
    switch (activeTab) {
      case "technical":
        return <TechnicalAndBOQ onOpenBOQModal={handleOpenBOQModal} />;
      case "collaboration":
        return <CollaborationAndWorkflow />;
      case "reports":
        return <ReportsAnalytics />;
      case "subcontract":
        return <SubcontractManagement />;
      default:
        return <PlanningAndScheduling />;
    }
  }, [activeTab, handleOpenBOQModal]);

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center gap-6 p-5 rounded-xl bg-gray-700 text-white">
          <div className="flex items-center gap-3">
            <FaFolderOpen className="text-indigo-400 text-3xl" />
            <h1 className="text-2xl font-extrabold">
              {activeProject?.name || "No Project Selected"}
            </h1>
            <FaLock className="text-gray-300" />
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <FaSitemap className="text-indigo-300" />
            <select
              value={activeDepartment}
              disabled={!canChangeDepartment || departments.length === 0}
              onChange={handleDepartmentChange}
              className={`px-3 py-2 rounded-lg text-black ${
                !canChangeDepartment
                  ? "bg-gray-200 cursor-not-allowed"
                  : "bg-white"
              }`}
            >
              <option value="">Select Department</option>
              {departments.map((d) => (
                <option key={d.id || d._id} value={d.id || d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </header>

        <div className="border-b bg-white rounded-t-xl px-4">
          <nav className="flex space-x-6 overflow-x-auto">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`py-3 border-b-2 transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? "border-purple-600 text-purple-600 font-semibold"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="bg-gray-50 rounded-xl p-6">{renderedContent}</div>
      </div>

      <BOQModal isOpen={showBOQModal} onClose={handleCloseBOQModal} />
    </MainLayout>
  );
}

export default memo(ProjectManagementPage);
