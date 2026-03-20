import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MapPin, Clock, User, Briefcase, CameraIcon } from "lucide-react";

export const AttendanceDetailsModal = ({ isOpen, onClose, data }) => {
  if (!data) return null;

  const { emp, att } = data;

  const checkIn = att?.checkInTime
    ? new Date(att.checkInTime).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : att?.checkIn || "—";

  const checkOut = att?.checkOutTime
    ? new Date(att.checkOutTime).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : att?.checkOut || "—";

  const status = att?.status || "Absent";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Attendance Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* 👤 Employee Info */}
          <div className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 p-4 rounded-xl shadow-sm border">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-indigo-600" />
                <span className="font-semibold text-sm">Employee Info</span>
              </div>

              <span
                className={`text-xs px-3 py-1 rounded-full font-medium ${
                  status === "Present"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-600"
                }`}
              >
                {status}
              </span>
            </div>

            {/* Body */}
            <div className="flex items-center gap-3">
              {/* Avatar */}
              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-semibold">
                {(emp.fullName || emp.name)?.charAt(0)}
              </div>

              {/* Info */}
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {emp.fullName || emp.name}
                </p>

                <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                  <Briefcase className="h-3 w-3" />
                  {emp.role}
                </p>
              </div>
            </div>
          </div>

          {/* ⏰ Time Info */}
          <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-indigo-600" />
              <span className="font-semibold">Timing</span>
            </div>

            <div className="flex justify-between text-sm">
              <p>
                <span className="text-gray-500">Check-in:</span> {checkIn}
              </p>
              <p>
                <span className="text-gray-500">Check-out:</span> {checkOut}
              </p>
            </div>
          </div>

          {/* 📍 Location */}
          <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="h-4 w-4 text-indigo-600" />
              <span className="font-semibold">Location</span>
            </div>

            <p className="text-sm text-gray-600">
              {att?.checkInAddress || "No address available"}
            </p>

            {att?.checkInLatitude && att?.checkInLongitude && (
              <a
                href={`https://www.google.com/maps?q=${att.checkInLatitude},${att.checkInLongitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 text-xs bg-indigo-600 text-white px-3 py-1 rounded-md hover:bg-indigo-700"
              >
                View on Map
              </a>
            )}
          </div>

          {/* 📸 Selfie */}
          {att?.checkInSelfieUrl && (
            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
              <CameraIcon className="h-4 w-4 text-indigo-600" />
              <p className="font-semibold"> User Site Selfie</p>
                </div>
              <img
                src={att.checkInSelfieUrl}
                alt="Check-in selfie"
                className="w-full max-h-64 object-cover rounded-lg border"
              />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
