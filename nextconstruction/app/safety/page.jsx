"use client";

import { useSelector } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldCheck, AlertTriangle, ClipboardCheck, AlertCircle, FileText } from "lucide-react";
import {
  SafetyInspectionTab,
  IncidentReportingTab,
  ComplianceAuditsTab,
  RiskAssessmentTab,
  InsuranceLegalTab,
} from "@/components/hse";

export default function HealthSafetyPage() {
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
          <h1 className="text-3xl font-bold">Health & Safety (HSE) Management</h1>
          <p className="text-gray-500 mt-1">
            Manage safety inspections, incidents, compliance audits, risk assessments, and
            legal documentation across all projects.
          </p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="inspections" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 gap-2 h-auto p-1">
            <TabsTrigger value="inspections" className="flex items-center gap-2 py-3 px-4">
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Safety Inspection Tracking</span>
              <span className="sm:hidden">Inspections</span>
            </TabsTrigger>
            <TabsTrigger value="incidents" className="flex items-center gap-2 py-3 px-4">
              <AlertTriangle className="h-4 w-4" />
              <span className="hidden sm:inline">Incident Reporting & Management</span>
              <span className="sm:hidden">Incidents</span>
            </TabsTrigger>
            <TabsTrigger value="compliance" className="flex items-center gap-2 py-3 px-4">
              <ClipboardCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Compliance Audits & Safety Training</span>
              <span className="sm:hidden">Compliance</span>
            </TabsTrigger>
            <TabsTrigger value="risks" className="flex items-center gap-2 py-3 px-4">
              <AlertCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Risk Assessments Mgmt & Mitigation</span>
              <span className="sm:hidden">Risks</span>
            </TabsTrigger>
            <TabsTrigger value="documents" className="flex items-center gap-2 py-3 px-4">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Insurance & Legal Documentation</span>
              <span className="sm:hidden">Documents</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="inspections">
            <SafetyInspectionTab />
          </TabsContent>

          <TabsContent value="incidents">
            <IncidentReportingTab />
          </TabsContent>

          <TabsContent value="compliance">
            <ComplianceAuditsTab />
          </TabsContent>

          <TabsContent value="risks">
            <RiskAssessmentTab />
          </TabsContent>

          <TabsContent value="documents">
            <InsuranceLegalTab />
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
