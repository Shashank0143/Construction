"use client";

import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FileText,
  Calculator,
  DollarSign,
  Lock,
  Receipt,
  Building2,
  PlusCircle,
  Link2,
  BadgeCheck,
  Wrench,
} from "lucide-react";

// Feature Card Component
const FeatureCard = ({ title, description, icon: Icon, color, onClick }) => (
  <Card 
    className="cursor-pointer hover:shadow-lg transition-all duration-300 border border-gray-100 h-full"
    onClick={onClick}
  >
    <CardContent className="p-4 sm:p-6 flex flex-col h-full">
      <div className={`w-10 h-10 sm:w-12 sm:h-12 ${color} rounded-full flex items-center justify-center mb-3 sm:mb-4 flex-shrink-0`}>
        <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
      </div>
      <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-2">{title}</h3>
      <p className="text-gray-600 text-xs sm:text-sm flex-grow">{description}</p>
    </CardContent>
  </Card>
);

export default function SalesPage() {
  const router = useRouter();
  const { activeProject } = useSelector((state) => state.projects);

  if (!activeProject) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <Card className="w-full max-w-md text-center">
            <CardHeader>
              <div className="mx-auto p-4 bg-gray-100 rounded-full w-fit mb-4">
                <Receipt className="h-10 w-10 text-gray-400" />
              </div>
              <CardTitle className="text-xl">No Project Selected</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Please select a project from the dropdown in the navigation bar
                to manage sales and billing.
              </p>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-4 sm:p-6 space-y-6 sm:space-y-8">
        {/* Page Header */}
        <div className="border-b pb-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Sales & Billing Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage invoices, payments, taxes, and financial tracking for{" "}
            <span className="font-medium text-primary">{activeProject.name}</span>
          </p>
        </div>

        {/* Section 1: Invoicing & Document Generation */}
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-700 mb-3 sm:mb-4">
            Invoicing & Document Generation
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            <FeatureCard
              title="New Invoice / Proforma"
              description="Create a new invoice, convert proforma, and ensure GST compliance."
              icon={FileText}
              color="bg-green-500"
              onClick={() => router.push("/sales/new-invoice")}
            />
            <FeatureCard
              title="Progress (RA) Billing"
              description="Generate invoices based on project completion stages and issue all docs."
              icon={Building2}
              color="bg-purple-500"
              onClick={() => router.push("/sales/ra-billing")}
            />
            <FeatureCard
              title="Debit / Credit Notes"
              description="Issue notes for changes in taxable amount or returns."
              icon={PlusCircle}
              color="bg-yellow-500"
              onClick={() => router.push("/sales/debit-credit-notes")}
            />
          </div>
        </div>

        {/* Section 2: Tax & Compliance */}
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-700 mb-3 sm:mb-4">
            Tax & Compliance
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            <FeatureCard
              title="TDS Management"
              description="Calculate, deduct at source, and configure rates."
              icon={Receipt}
              color="bg-red-500"
              onClick={() => router.push("/sales/tds-management")}
            />
            <FeatureCard
              title="GST Calculation"
              description="Calculate IGST, CGST, SGST based on location and service type."
              icon={Calculator}
              color="bg-blue-500"
              onClick={() => router.push("/sales/gst-calculator")}
            />
            <FeatureCard
              title="GSTN Integration"
              description="Verify invoices"
              icon={Link2}
              color="bg-teal-500"
              onClick={() => router.push("/sales/gstn-integration")}
            />
            <FeatureCard
              title="PAN Validation"
              description="Ensure PAN of all contractors/vendors is validated."
              icon={BadgeCheck}
              color="bg-orange-500"
              onClick={() => router.push("/sales/pan-validation")}
            />
          </div>
        </div>

        {/* Section 3: Financial Tracking */}
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-700 mb-3 sm:mb-4">
            Financial Tracking
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            <FeatureCard
              title="Payment Tracking"
              description="Monitor statuses, pending dues, and overdue amounts."
              icon={DollarSign}
              color="bg-lime-600"
              onClick={() => router.push("/sales/payment-tracking")}
            />
            <FeatureCard
              title="Retention Management"
              description="Track retention amounts held until project handover."
              icon={Lock}
              color="bg-cyan-500"
              onClick={() => router.push("/sales/retention-management")}
            />
            <FeatureCard
              title="Holding Deduction"
              description="Track amounts held for 'snag points' and release upon completion."
              icon={Wrench}
              color="bg-pink-500"
              onClick={() => router.push("/sales/holding-deduction")}
            />
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
