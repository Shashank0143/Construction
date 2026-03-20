"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Camera,
  Clock,
  LogIn,
  LogOut,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Calendar,
  Timer,
  AlertTriangle,
  User,
  History,
  IndianRupee,
  FileText,
  Wallet,
  ChevronLeft,
  ChevronRight,
  Plus,
  Loader2,
  Mail,
  Phone,
  Building,
  Briefcase,
} from "lucide-react";
import MainLayout from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  checkIn,
  checkOut,
  getTodayAttendance,
} from "@/services/checkInApi";
import {
  getMyDashboard,
  getMyAttendance,
  getMyLeaves,
  applyLeave,
  getMySalary,
} from "@/services/userDashboardApi";
import {
  getMyAdvancePayments,
  applyAdvancePayment,
  cancelAdvancePayment,
} from "@/services/advancePaymentApi";
import { toast } from "sonner";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const LEAVE_TYPES = [
  "Casual Leave",
  "Sick Leave",
  "Earned Leave",
  "Emergency Leave",
  "Personal Leave",
  "Other"
];

export default function UserDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  
  // Dashboard state
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Check-in state
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [address, setAddress] = useState("");
  const [showCamera, setShowCamera] = useState(false);
  const [selfieBlob, setSelfieBlob] = useState(null);
  const [selfiePreview, setSelfiePreview] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [stream, setStream] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);
  
  // Attendance calendar state
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [attendanceData, setAttendanceData] = useState(null);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  
  // Leave state
  const [leavesData, setLeavesData] = useState(null);
  const [leavesLoading, setLeavesLoading] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    leaveType: "",
    startDate: "",
    endDate: "",
    reason: "",
    isHalfDay: false
  });
  const [applyingLeave, setApplyingLeave] = useState(false);
  
  // Advance payment state
  const [advanceData, setAdvanceData] = useState([]);
  const [advanceLoading, setAdvanceLoading] = useState(false);
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [advanceForm, setAdvanceForm] = useState({
    amount: "",
    reason: "",
    requiredByDate: ""
  });
  const [applyingAdvance, setApplyingAdvance] = useState(false);
  
  // Salary state
  const [salaryData, setSalaryData] = useState(null);
  const [salaryLoading, setSalaryLoading] = useState(false);
  const [salaryYear, setSalaryYear] = useState(new Date().getFullYear());
  
  // Current time
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchDashboardData();
    fetchTodayAttendance();
  }, []);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  useEffect(() => {
    if (showCamera && stream && videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        videoRef.current.play()
          .then(() => setCameraReady(true))
          .catch(console.error);
      };
    }
  }, [showCamera, stream]);

  // Tab change handlers
  useEffect(() => {
    if (activeTab === "attendance") {
      fetchAttendanceData();
    } else if (activeTab === "leaves" && !leavesData) {
      fetchLeavesData();
    } else if (activeTab === "advance" && advanceData.length === 0) {
      fetchAdvanceData();
    } else if (activeTab === "salary" && !salaryData) {
      fetchSalaryData();
    }
  }, [activeTab]);

  // Refetch attendance when month changes
  useEffect(() => {
    if (activeTab === "attendance") {
      fetchAttendanceData();
    }
  }, [selectedMonth, selectedYear]);

  const fetchDashboardData = async () => {
    try {
      const response = await getMyDashboard();
      if (response.success) {
        setDashboardData(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTodayAttendance = async () => {
    try {
      const response = await getTodayAttendance();
      if (response.success && response.data) {
        setTodayAttendance(response.data);
        setIsCheckedIn(response.data.checkInTime && !response.data.checkOutTime);
      }
    } catch (err) {
      console.error("Failed to fetch today attendance:", err);
    }
  };

  const fetchAttendanceData = async () => {
    setAttendanceLoading(true);
    try {
      const response = await getMyAttendance(selectedMonth, selectedYear);
      if (response.success) {
        setAttendanceData(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch attendance:", err);
    } finally {
      setAttendanceLoading(false);
    }
  };

  const fetchLeavesData = async () => {
    setLeavesLoading(true);
    try {
      const response = await getMyLeaves(new Date().getFullYear());
      if (response.success) {
        setLeavesData(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch leaves:", err);
    } finally {
      setLeavesLoading(false);
    }
  };

  const fetchAdvanceData = async () => {
    setAdvanceLoading(true);
    try {
      const response = await getMyAdvancePayments();
      if (response.success) {
        setAdvanceData(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch advance payments:", err);
    } finally {
      setAdvanceLoading(false);
    }
  };

  const fetchSalaryData = async () => {
    setSalaryLoading(true);
    try {
      const response = await getMySalary(salaryYear);
      if (response.success) {
        setSalaryData(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch salary:", err);
    } finally {
      setSalaryLoading(false);
    }
  };

  // Location functions
  const getCurrentLocation = useCallback(() => {
    setFetchingLocation(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      setFetchingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ latitude, longitude });
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          if (data.display_name) {
            setAddress(data.display_name);
          }
        } catch (e) {
          console.log("Could not fetch address");
        }
        setFetchingLocation(false);
      },
      (error) => {
        let errorMessage = "Failed to get location";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location permission denied";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location unavailable";
            break;
          case error.TIMEOUT:
            errorMessage = "Location request timed out";
            break;
        }
        setLocationError(errorMessage);
        setFetchingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  // Camera functions
  const startCamera = async () => {
    setCameraError(null);
    setCameraReady(false);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
        audio: false,
      });
      setStream(mediaStream);
      setShowCamera(true);
    } catch (err) {
      setCameraError("Failed to access camera");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setShowCamera(false);
    setCameraReady(false);
  };

  const captureSelfie = () => {
    if (!cameraReady || !videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (!video.videoWidth || !video.videoHeight) return;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (!blob) return;
      setSelfieBlob(blob);
      setSelfiePreview(URL.createObjectURL(blob));
      stopCamera();
    }, "image/jpeg", 0.8);
  };

  const clearSelfie = () => {
    if (selfiePreview) URL.revokeObjectURL(selfiePreview);
    setSelfieBlob(null);
    setSelfiePreview(null);
  };

  // Check-in/out handlers
  const handleCheckIn = async () => {
    if (!location) {
      toast.error("Please get your location first");
      return;
    }
    
    setActionLoading(true);
    try {
      const checkInData = {
        latitude: location.latitude,
        longitude: location.longitude,
        address: address,
        selfie: selfieBlob || null,
        projectId: dashboardData?.user?.projectId?._id || dashboardData?.user?.projectId
      };
      
      const response = await checkIn(checkInData);
      if (response.success) {
        toast.success("Checked in successfully!");
        setIsCheckedIn(true);
        setTodayAttendance(response.data);
        clearSelfie();
        setLocation(null);
        setAddress("");
        fetchDashboardData();
      } else {
        toast.error(response.message || "Check-in failed");
      }
    } catch (err) {
      toast.error("Check-in failed");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!location) {
      toast.error("Please get your location first");
      return;
    }
    
    setActionLoading(true);
    try {
      const checkOutData = {
        latitude: location.latitude,
        longitude: location.longitude,
        address: address,
        selfie: selfieBlob || null,
        projectId: dashboardData?.user?.projectId?._id || dashboardData?.user?.projectId
      };
      
      const response = await checkOut(checkOutData);
      if (response.success) {
        toast.success("Checked out successfully!");
        setIsCheckedIn(false);
        setTodayAttendance(response.data);
        clearSelfie();
        setLocation(null);
        setAddress("");
        fetchDashboardData();
      } else {
        toast.error(response.message || "Check-out failed");
      }
    } catch (err) {
      toast.error("Check-out failed");
    } finally {
      setActionLoading(false);
    }
  };

  // Leave handlers
  const handleApplyLeave = async () => {
    if (!leaveForm.leaveType || !leaveForm.startDate || !leaveForm.endDate || !leaveForm.reason) {
      toast.error("Please fill all fields");
      return;
    }
    
    setApplyingLeave(true);
    try {
      const response = await applyLeave(leaveForm);
      if (response.success) {
        toast.success("Leave application submitted!");
        setShowLeaveModal(false);
        setLeaveForm({ leaveType: "", startDate: "", endDate: "", reason: "", isHalfDay: false });
        fetchLeavesData();
        fetchDashboardData();
      } else {
        toast.error(response.message || "Failed to apply leave");
      }
    } catch (err) {
      toast.error("Failed to apply leave");
    } finally {
      setApplyingLeave(false);
    }
  };

  // Advance payment handlers
  const handleApplyAdvance = async () => {
    if (!advanceForm.amount || !advanceForm.reason) {
      toast.error("Please fill amount and reason");
      return;
    }
    
    setApplyingAdvance(true);
    try {
      const response = await applyAdvancePayment({
        amount: parseFloat(advanceForm.amount),
        reason: advanceForm.reason,
        requiredByDate: advanceForm.requiredByDate || null
      });
      if (response.success) {
        toast.success("Advance payment request submitted!");
        setShowAdvanceModal(false);
        setAdvanceForm({ amount: "", reason: "", requiredByDate: "" });
        fetchAdvanceData();
        fetchDashboardData();
      } else {
        toast.error(response.message || "Failed to apply");
      }
    } catch (err) {
      toast.error("Failed to apply");
    } finally {
      setApplyingAdvance(false);
    }
  };

  const handleCancelAdvance = async (id) => {
    try {
      const response = await cancelAdvancePayment(id);
      if (response.success) {
        toast.success("Request cancelled");
        fetchAdvanceData();
      } else {
        toast.error(response.message || "Failed to cancel");
      }
    } catch (err) {
      toast.error("Failed to cancel");
    }
  };

  // Month navigation for attendance
  const navigateMonth = (direction) => {
    let newMonth = selectedMonth + direction;
    let newYear = selectedYear;
    
    if (newMonth > 12) {
      newMonth = 1;
      newYear++;
    } else if (newMonth < 1) {
      newMonth = 12;
      newYear--;
    }
    
    setSelectedMonth(newMonth);
    setSelectedYear(newYear);
  };

  // Format currency
  const formatINR = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  // Get status color
  const getStatusColor = (status) => {
    const colors = {
      Present: "bg-green-500",
      Absent: "bg-red-500",
      "Half-Day": "bg-yellow-500",
      Leave: "bg-blue-500",
      Late: "bg-orange-500",
      Holiday: "bg-purple-500",
      Upcoming: "bg-gray-300"
    };
    return colors[status] || "bg-gray-400";
  };

  const getStatusBadge = (status) => {
    const variants = {
      Pending: "bg-yellow-100 text-yellow-800",
      Approved: "bg-green-100 text-green-800",
      Rejected: "bg-red-100 text-red-800",
      Disbursed: "bg-blue-100 text-blue-800",
      Cancelled: "bg-gray-100 text-gray-800",
      Paid: "bg-green-100 text-green-800",
      Unpaid: "bg-orange-100 text-orange-800"
    };
    return variants[status] || "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-[calc(100vh-100px)]">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <User className="h-8 w-8 text-indigo-600" />
              My Dashboard
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Welcome back, {dashboardData?.user?.fullName || dashboardData?.user?.firstName || "User"}
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-mono font-bold text-indigo-600">
              {currentTime.toLocaleTimeString()}
            </div>
            <div className="text-sm text-gray-500">
              {currentTime.toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="attendance" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Attendance</span>
            </TabsTrigger>
            <TabsTrigger value="leaves" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Leaves</span>
            </TabsTrigger>
            <TabsTrigger value="advance" className="flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              <span className="hidden sm:inline">Advance</span>
            </TabsTrigger>
            <TabsTrigger value="salary" className="flex items-center gap-2">
              <IndianRupee className="h-4 w-4" />
              <span className="hidden sm:inline">Salary</span>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* User Profile Card */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5 text-indigo-600" />
                    My Profile
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
                      {dashboardData?.user?.firstName?.charAt(0) || "U"}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{dashboardData?.user?.fullName || "User"}</h3>
                      <p className="text-sm text-gray-500">{dashboardData?.user?.role || "Employee"}</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail className="h-4 w-4" />
                      <span>{dashboardData?.user?.email || "-"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Phone className="h-4 w-4" />
                      <span>{dashboardData?.user?.phone || "-"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Building className="h-4 w-4" />
                      <span>{dashboardData?.user?.projectId?.name || "No Project"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Briefcase className="h-4 w-4" />
                      <span>{dashboardData?.user?.departmentId?.name || "No Department"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Quick Stats</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {dashboardData?.attendance?.presentDays || 0}
                      </div>
                      <div className="text-sm text-gray-600">Days Present</div>
                    </div>
                    <div className="p-4 bg-red-50 rounded-lg">
                      <div className="text-2xl font-bold text-red-600">
                        {dashboardData?.attendance?.absentDays || 0}
                      </div>
                      <div className="text-sm text-gray-600">Days Absent</div>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {dashboardData?.leaves?.remaining || 24}
                      </div>
                      <div className="text-sm text-gray-600">Leaves Left</div>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        {formatINR(dashboardData?.salary?.lastMonth || 0)}
                      </div>
                      <div className="text-sm text-gray-600">Last Salary</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Check In/Out Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-indigo-600" />
                  Today&apos;s Attendance
                </CardTitle>
                <CardDescription>
                  {todayAttendance?.status 
                    ? `Status: ${todayAttendance.status}` 
                    : "Mark your attendance for today"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Today's Status */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <LogIn className="h-5 w-5 text-green-600" />
                        <div>
                          <div className="text-sm text-gray-500">Check In</div>
                          <div className="font-semibold">
                            {todayAttendance?.checkInTime
                              ? new Date(todayAttendance.checkInTime).toLocaleTimeString()
                              : "--:--"}
                          </div>
                        </div>
                      </div>
                      {todayAttendance?.isLate && (
                        <Badge variant="destructive">Late</Badge>
                      )}
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <LogOut className="h-5 w-5 text-red-600" />
                        <div>
                          <div className="text-sm text-gray-500">Check Out</div>
                          <div className="font-semibold">
                            {todayAttendance?.checkOutTime
                              ? new Date(todayAttendance.checkOutTime).toLocaleTimeString()
                              : "--:--"}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Check In/Out Actions */}
                  <div className="space-y-4">
                    {/* Location */}
                    <div>
                      <Button
                        onClick={getCurrentLocation}
                        variant="outline"
                        className="w-full"
                        disabled={fetchingLocation}
                      >
                        {fetchingLocation ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        ) : (
                          <MapPin className="h-4 w-4 mr-2" />
                        )}
                        {location ? "Location Captured" : "Get Location"}
                      </Button>
                      {location && (
                        <p className="text-xs text-gray-500 mt-1 truncate">
                          {address || `${location.latitude}, ${location.longitude}`}
                        </p>
                      )}
                      {locationError && (
                        <p className="text-xs text-red-500 mt-1">{locationError}</p>
                      )}
                    </div>

                    {/* Camera */}
                    <div>
                      {!selfiePreview ? (
                        <Button
                          onClick={startCamera}
                          variant="outline"
                          className="w-full"
                        >
                          <Camera className="h-4 w-4 mr-2" />
                          Take Selfie (Optional)
                        </Button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <img 
                            src={selfiePreview} 
                            alt="Selfie" 
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                          <Button variant="outline" size="sm" onClick={clearSelfie}>
                            Remove
                          </Button>
                        </div>
                      )}
                    </div>

                    {/* Check In/Out Button */}
                    <Button
                      onClick={isCheckedIn ? handleCheckOut : handleCheckIn}
                      className={`w-full ${isCheckedIn ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}`}
                      disabled={!location || actionLoading}
                    >
                      {actionLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : isCheckedIn ? (
                        <LogOut className="h-4 w-4 mr-2" />
                      ) : (
                        <LogIn className="h-4 w-4 mr-2" />
                      )}
                      {isCheckedIn ? "Check Out" : "Check In"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Camera Modal */}
            <AnimatePresence>
              {showCamera && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                >
                  <motion.div
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.9 }}
                    className="bg-white rounded-xl p-4 max-w-md w-full"
                  >
                    <h3 className="font-semibold mb-4">Take Selfie</h3>
                    <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                      <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                    </div>
                    <canvas ref={canvasRef} className="hidden" />
                    <div className="flex gap-2 mt-4">
                      <Button variant="outline" onClick={stopCamera} className="flex-1">
                        Cancel
                      </Button>
                      <Button onClick={captureSelfie} disabled={!cameraReady} className="flex-1">
                        Capture
                      </Button>
                    </div>
                    {cameraError && <p className="text-red-500 text-sm mt-2">{cameraError}</p>}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </TabsContent>

          {/* Attendance Tab */}
          <TabsContent value="attendance" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-indigo-600" />
                    Monthly Attendance
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={() => navigateMonth(-1)}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="font-medium min-w-[140px] text-center">
                      {MONTHS[selectedMonth - 1]} {selectedYear}
                    </span>
                    <Button variant="outline" size="icon" onClick={() => navigateMonth(1)}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {attendanceLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                  </div>
                ) : (
                  <>
                    {/* Summary */}
                    {attendanceData?.summary && (
                      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
                        <div className="p-3 bg-gray-50 rounded-lg text-center">
                          <div className="text-lg font-bold">{attendanceData.summary.workingDays}</div>
                          <div className="text-xs text-gray-500">Working Days</div>
                        </div>
                        <div className="p-3 bg-green-50 rounded-lg text-center">
                          <div className="text-lg font-bold text-green-600">{attendanceData.summary.presentDays}</div>
                          <div className="text-xs text-gray-500">Present</div>
                        </div>
                        <div className="p-3 bg-red-50 rounded-lg text-center">
                          <div className="text-lg font-bold text-red-600">{attendanceData.summary.absentDays}</div>
                          <div className="text-xs text-gray-500">Absent</div>
                        </div>
                        <div className="p-3 bg-yellow-50 rounded-lg text-center">
                          <div className="text-lg font-bold text-yellow-600">{attendanceData.summary.halfDays}</div>
                          <div className="text-xs text-gray-500">Half Day</div>
                        </div>
                        <div className="p-3 bg-blue-50 rounded-lg text-center">
                          <div className="text-lg font-bold text-blue-600">{attendanceData.summary.leaveDays}</div>
                          <div className="text-xs text-gray-500">Leave</div>
                        </div>
                        <div className="p-3 bg-orange-50 rounded-lg text-center">
                          <div className="text-lg font-bold text-orange-600">{attendanceData.summary.lateDays}</div>
                          <div className="text-xs text-gray-500">Late</div>
                        </div>
                      </div>
                    )}

                    {/* Calendar Grid */}
                    <div className="grid grid-cols-7 gap-1">
                      {/* Day Headers */}
                      {DAYS.map((day) => (
                        <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                          {day}
                        </div>
                      ))}
                      
                      {/* Empty cells for days before first of month */}
                      {attendanceData?.attendance?.[0] && 
                        Array.from({ length: attendanceData.attendance[0].dayOfWeek }).map((_, i) => (
                          <div key={`empty-${i}`} className="aspect-square" />
                        ))
                      }
                      
                      {/* Calendar Days */}
                      {attendanceData?.attendance?.map((day) => (
                        <div
                          key={day.date}
                          className={`aspect-square p-1 rounded-lg border ${
                            day.status === 'Present' || day.status === 'Late' 
                              ? 'bg-green-50 border-green-200' 
                              : day.status === 'Absent' 
                              ? 'bg-red-50 border-red-200'
                              : day.status === 'Leave'
                              ? 'bg-blue-50 border-blue-200'
                              : day.status === 'Half-Day'
                              ? 'bg-yellow-50 border-yellow-200'
                              : day.isSunday
                              ? 'bg-purple-50 border-purple-200'
                              : 'bg-gray-50 border-gray-200'
                          }`}
                        >
                          <div className="text-xs font-medium">{day.day}</div>
                          <div className={`w-2 h-2 rounded-full mx-auto mt-1 ${getStatusColor(day.status)}`} />
                          {day.checkInTime && (
                            <div className="text-[10px] text-center text-gray-500 mt-1">
                              {new Date(day.checkInTime).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Legend */}
                    <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t">
                      <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-500" /><span className="text-sm">Present</span></div>
                      <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500" /><span className="text-sm">Absent</span></div>
                      <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-yellow-500" /><span className="text-sm">Half Day</span></div>
                      <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500" /><span className="text-sm">Leave</span></div>
                      <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-orange-500" /><span className="text-sm">Late</span></div>
                      <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-purple-500" /><span className="text-sm">Holiday</span></div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Leaves Tab */}
          <TabsContent value="leaves" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-indigo-600" />
                      Leave Management
                    </CardTitle>
                    <CardDescription>
                      Balance: {leavesData?.balance?.remaining || 24} days remaining
                    </CardDescription>
                  </div>
                  <Button onClick={() => setShowLeaveModal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Apply Leave
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Leave Balance */}
                {leavesData?.balance && (
                  <div className="grid grid-cols-4 gap-4 mb-6">
                    <div className="p-4 bg-blue-50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-blue-600">{leavesData.balance.total}</div>
                      <div className="text-sm text-gray-600">Total</div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-green-600">{leavesData.balance.remaining}</div>
                      <div className="text-sm text-gray-600">Remaining</div>
                    </div>
                    <div className="p-4 bg-red-50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-red-600">{leavesData.balance.used}</div>
                      <div className="text-sm text-gray-600">Used</div>
                    </div>
                    <div className="p-4 bg-yellow-50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-yellow-600">{leavesData.balance.pending}</div>
                      <div className="text-sm text-gray-600">Pending</div>
                    </div>
                  </div>
                )}

                {/* Leave History */}
                {leavesLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                  </div>
                ) : leavesData?.leaves?.length > 0 ? (
                  <div className="space-y-3">
                    {leavesData.leaves.map((leave) => (
                      <div
                        key={leave._id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div>
                          <div className="font-medium">{leave.leaveType}</div>
                          <div className="text-sm text-gray-500">
                            {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                            {" "}({leave.days} days)
                          </div>
                          <div className="text-sm text-gray-500">{leave.reason}</div>
                        </div>
                        <Badge className={getStatusBadge(leave.status)}>{leave.status}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No leave records found
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Advance Payment Tab */}
          <TabsContent value="advance" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Wallet className="h-5 w-5 text-indigo-600" />
                    Advance Payment Requests
                  </CardTitle>
                  <Button onClick={() => setShowAdvanceModal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Request Advance
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {advanceLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                  </div>
                ) : advanceData.length > 0 ? (
                  <div className="space-y-3">
                    {advanceData.map((advance) => (
                      <div
                        key={advance._id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div>
                          <div className="font-medium">{formatINR(advance.amount)}</div>
                          <div className="text-sm text-gray-500">{advance.reason}</div>
                          <div className="text-xs text-gray-400">
                            {new Date(advance.requestDate).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getStatusBadge(advance.status)}>{advance.status}</Badge>
                          {advance.status === "Pending" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancelAdvance(advance._id)}
                            >
                              Cancel
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No advance payment requests
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Salary Tab */}
          <TabsContent value="salary" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <IndianRupee className="h-5 w-5 text-indigo-600" />
                    Salary Details
                  </CardTitle>
                  <Select 
                    value={salaryYear.toString()} 
                    onValueChange={(v) => {
                      setSalaryYear(parseInt(v));
                      setSalaryData(null);
                      fetchSalaryData();
                    }}
                  >
                    <SelectTrigger className="w-[120px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[2024, 2025, 2026].map((y) => (
                        <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {/* Year Summary */}
                {salaryData?.yearSummary && (
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="p-4 bg-green-50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatINR(salaryData.yearSummary.totalEarnings)}
                      </div>
                      <div className="text-sm text-gray-600">Total Earnings</div>
                    </div>
                    <div className="p-4 bg-red-50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-red-600">
                        {formatINR(salaryData.yearSummary.totalDeductions)}
                      </div>
                      <div className="text-sm text-gray-600">Total Deductions</div>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {salaryData.yearSummary.monthsPaid}
                      </div>
                      <div className="text-sm text-gray-600">Months Paid</div>
                    </div>
                  </div>
                )}

                {/* Payslips */}
                {salaryLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                  </div>
                ) : salaryData?.payroll?.length > 0 ? (
                  <div className="space-y-3">
                    {salaryData.payroll.map((slip) => (
                      <div
                        key={slip._id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div>
                          <div className="font-medium">
                            {MONTHS[slip.month - 1]} {slip.year}
                          </div>
                          <div className="text-sm text-gray-500">
                            Basic: {formatINR(slip.basicPay)} | Allowances: {formatINR(slip.totalAllowances || 0)} | Deductions: {formatINR(slip.totalDeductions || 0)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-lg">{formatINR(slip.netPay)}</div>
                          <Badge className={getStatusBadge(slip.status)}>{slip.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No salary records found for {salaryYear}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Leave Application Modal */}
        <Dialog open={showLeaveModal} onOpenChange={setShowLeaveModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Apply for Leave</DialogTitle>
              <DialogDescription>Fill in the details to submit your leave request</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Leave Type</Label>
                <Select 
                  value={leaveForm.leaveType} 
                  onValueChange={(v) => setLeaveForm(prev => ({ ...prev, leaveType: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select leave type" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEAVE_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Start Date</Label>
                  <Input 
                    type="date" 
                    value={leaveForm.startDate}
                    onChange={(e) => setLeaveForm(prev => ({ ...prev, startDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>End Date</Label>
                  <Input 
                    type="date" 
                    value={leaveForm.endDate}
                    onChange={(e) => setLeaveForm(prev => ({ ...prev, endDate: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <Label>Reason</Label>
                <Textarea 
                  value={leaveForm.reason}
                  onChange={(e) => setLeaveForm(prev => ({ ...prev, reason: e.target.value }))}
                  placeholder="Enter reason for leave"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowLeaveModal(false)}>Cancel</Button>
              <Button onClick={handleApplyLeave} disabled={applyingLeave}>
                {applyingLeave && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Submit
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Advance Payment Modal */}
        <Dialog open={showAdvanceModal} onOpenChange={setShowAdvanceModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Advance Payment</DialogTitle>
              <DialogDescription>Fill in the details to submit your advance request</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Amount (₹)</Label>
                <Input 
                  type="number" 
                  value={advanceForm.amount}
                  onChange={(e) => setAdvanceForm(prev => ({ ...prev, amount: e.target.value }))}
                  placeholder="Enter amount"
                />
              </div>
              <div>
                <Label>Required By (Optional)</Label>
                <Input 
                  type="date" 
                  value={advanceForm.requiredByDate}
                  onChange={(e) => setAdvanceForm(prev => ({ ...prev, requiredByDate: e.target.value }))}
                />
              </div>
              <div>
                <Label>Reason</Label>
                <Textarea 
                  value={advanceForm.reason}
                  onChange={(e) => setAdvanceForm(prev => ({ ...prev, reason: e.target.value }))}
                  placeholder="Enter reason for advance"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAdvanceModal(false)}>Cancel</Button>
              <Button onClick={handleApplyAdvance} disabled={applyingAdvance}>
                {applyingAdvance && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Submit
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
