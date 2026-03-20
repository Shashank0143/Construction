"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Search, CheckCircle, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function PANValidationPage() {
  const router = useRouter();
  const { activeProject } = useSelector((state) => state.projects);

  const [pan, setPan] = useState("");
  const [loading, setLoading] = useState(false);
  const [panDetails, setPanDetails] = useState(null);

  const dummyData = {
    pan: "ABCDE1234F",
    name: "Rohit Verma",
    status: "Active",
    category: "Individual",
    lastUpdated: "10 July 2023",
    aadhaarLinked: true,
    fatherName: "Mohan Verma",
    dateOfBirth: "15 Aug 1985",
  };

  const handleValidate = () => {
    if (!pan) {
      toast.error("Please enter a PAN Number");
      return;
    }

    // PAN format validation
    const regex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
    if (!regex.test(pan)) {
      toast.error("Invalid PAN format. Example: ABCDE1234F");
      return;
    }

    setLoading(true);

    // Simulate API call
    setTimeout(() => {
      setPanDetails({ ...dummyData, pan: pan });
      setLoading(false);
      toast.success("PAN validated successfully!");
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
                Please select a project to use PAN Validation.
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
            PAN Validation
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

        {/* PAN Input Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-orange-500" />
              Validate PAN Number
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                type="text"
                placeholder="Enter PAN Number (e.g., ABCDE1234F)"
                value={pan}
                onChange={(e) => setPan(e.target.value.toUpperCase())}
                maxLength={10}
                className="flex-1 uppercase"
              />
              <Button
                onClick={handleValidate}
                disabled={loading}
                className="gap-2 bg-orange-600 hover:bg-orange-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Validating...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4" />
                    Validate
                  </>
                )}
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Enter the 10-character PAN to verify identity details.
            </p>
          </CardContent>
        </Card>

        {/* PAN Details Card */}
        {panDetails && (
          <Card className="border-green-200 bg-green-50/30">
            <CardHeader>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <CardTitle className="text-xl text-green-800">PAN Details</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-4">
                <DetailCard label="PAN Number" value={panDetails.pan} />
                <DetailCard label="Name" value={panDetails.name} />
                <DetailCard label="Status" value={panDetails.status} highlight />
                <DetailCard label="Category" value={panDetails.category} />
                <DetailCard
                  label="Aadhaar Linked"
                  value={panDetails.aadhaarLinked ? "Yes" : "No"}
                  highlight={panDetails.aadhaarLinked}
                />
                <DetailCard label="Last Updated" value={panDetails.lastUpdated} />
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
        <Card className="mt-6 bg-orange-50 border-orange-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-orange-800 mb-2">About PAN Validation</h3>
            <ul className="text-sm text-orange-700 space-y-1 list-disc list-inside">
              <li>Verify PAN authenticity of contractors and vendors</li>
              <li>Required for TDS compliance (Form 26Q filing)</li>
              <li>Ensure correct PAN for accurate tax deduction</li>
              <li>Check Aadhaar linkage status for compliance</li>
            </ul>
          </CardContent>
        </Card>

        {/* PAN Format Info */}
        <Card className="mt-4 bg-gray-50">
          <CardContent className="p-4">
            <h3 className="font-semibold text-gray-800 mb-2">PAN Format Guide</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <p>
                <strong>Format:</strong> AAAAA9999A
              </p>
              <p>First 5 characters: Letters (A-Z)</p>
              <p>Next 4 characters: Numbers (0-9)</p>
              <p>Last character: Letter (A-Z)</p>
              <p className="mt-2">
                <strong>4th Character indicates category:</strong> P = Individual, C = Company,
                H = HUF, F = Firm, A = AOP, T = Trust
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
