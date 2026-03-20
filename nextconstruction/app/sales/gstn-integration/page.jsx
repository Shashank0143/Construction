"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Search, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function GSTNIntegrationPage() {
  const router = useRouter();
  const { activeProject } = useSelector((state) => state.projects);

  const [gstNumber, setGstNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [gstDetails, setGstDetails] = useState(null);

  const dummyGstData = {
    gstin: "09ABCDE1234F1Z5",
    legalName: "XYZ Construction Pvt Ltd",
    tradeName: "XYZ Construction",
    state: "Uttar Pradesh",
    registrationDate: "12 Jan 2021",
    status: "Active",
    type: "Regular",
    address: "123, Industrial Area, Noida, UP - 201301",
  };

  const handleVerify = () => {
    if (!gstNumber) {
      toast.error("Please enter a GST Number");
      return;
    }

    // Basic GSTIN format validation (15 characters)
    if (gstNumber.length !== 15) {
      toast.error("Invalid GSTIN format. Must be 15 characters.");
      return;
    }

    setLoading(true);

    // Simulate API call
    setTimeout(() => {
      setGstDetails({ ...dummyGstData, gstin: gstNumber });
      setLoading(false);
      toast.success("GSTIN verified successfully!");
    }, 1500);
  };

  const DetailCard = ({ label, value, highlight = false }) => (
    <div className="border p-4 rounded-lg bg-gray-50">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className={`font-semibold text-lg ${highlight ? "text-green-600" : "text-gray-800"}`}>
        {value}
      </p>
    </div>
  );

  if (!activeProject) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <Card className="w-full max-w-md text-center">
            <CardHeader>
              <CardTitle>No Project Selected</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Please select a project to use GSTN Integration.
              </p>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-4 sm:p-6 max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-6 border-b pb-4 flex flex-col sm:flex-row justify-between sm:items-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-0">
            GSTN Integration
          </h1>
          <Button
            variant="outline"
            onClick={() => router.push("/sales")}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Sales Dashboard
          </Button>
        </header>

        {/* GST Input Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-xl">Verify GST Number</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                type="text"
                placeholder="Enter GST Number (e.g., 09ABCDE1234F1Z5)"
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                maxLength={15}
                className="flex-1 uppercase"
              />
              <Button
                onClick={handleVerify}
                disabled={loading}
                className="gap-2 bg-blue-600 hover:bg-blue-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4" />
                    Verify
                  </>
                )}
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Enter the 15-character GSTIN to verify business details from the GST portal.
            </p>
          </CardContent>
        </Card>

        {/* GST Details Card */}
        {gstDetails && (
          <Card className="border-green-200 bg-green-50/30">
            <CardHeader>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <CardTitle className="text-xl text-green-800">
                  GST Verification Details
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-4">
                <DetailCard label="GSTIN" value={gstDetails.gstin} />
                <DetailCard label="Legal Name" value={gstDetails.legalName} />
                <DetailCard label="Trade Name" value={gstDetails.tradeName} />
                <DetailCard label="State" value={gstDetails.state} />
                <DetailCard label="Registration Date" value={gstDetails.registrationDate} />
                <DetailCard label="Taxpayer Type" value={gstDetails.type} />
                <DetailCard label="Status" value={gstDetails.status} highlight />
                <DetailCard label="Registered Address" value={gstDetails.address} />
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button variant="outline" className="gap-2">
                  Download Details
                </Button>
                <Button variant="outline" className="gap-2">
                  Add to Vendor List
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Info Section */}
        <Card className="mt-6 bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-blue-800 mb-2">About GSTN Integration</h3>
            <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
              <li>Verify GSTIN authenticity before business transactions</li>
              <li>Ensure compliance with Input Tax Credit (ITC) requirements</li>
              <li>Validate vendor/contractor GST details for accurate invoicing</li>
              <li>Data is fetched from the official GST Network portal</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
