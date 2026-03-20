"use client";

import { useSelector } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import {
  QualityAuditsSection,
  CorrectiveActionsSection,
  InspectionTrackingSection,
  DefectTrackingSection,
  StandardsTrackingSection,
} from "@/components/quality";

export default function QualityControlPage() {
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
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold">Quality Control & Assurance</h1>
          <p className="text-gray-500 mt-1">
            Manage quality audits, corrective actions, inspections, defects, and
            regulatory compliance across all projects.
          </p>
        </div>

        {/* All sections displayed vertically */}
        <QualityAuditsSection />
        <CorrectiveActionsSection />
        <InspectionTrackingSection />
        <DefectTrackingSection />
        <StandardsTrackingSection />
      </div>
    </MainLayout>
  );
}
