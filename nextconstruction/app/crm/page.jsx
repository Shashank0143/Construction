"use client";

import React from "react";
import { useSelector } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import {
  LeadAutoFetch,
  NotificationsConfig,
  Reminders,
  SupportTickets,
  FollowUps,
  TodoList,
  SalesPipeline,
  FeedbackTracking,
} from "@/components/crm";

const CRMPage = () => {
  const { activeProject } = useSelector((state) => state.projects);

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">CRM Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {/* Row 1 */}
          <LeadAutoFetch />
          <NotificationsConfig />
          <Reminders />

          {/* Row 2 */}
          <SupportTickets />
          <FollowUps />
          <TodoList />

          {/* Row 3 */}
          <SalesPipeline />
          <FeedbackTracking />
        </div>
      </div>
    </MainLayout>
  );
};

export default CRMPage;
