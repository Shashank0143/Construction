"use client";

import { useState, useCallback, memo } from "react";
import { useRouter } from "next/navigation";
import { FaUsers, FaEnvelope, FaFileAlt, FaFilePdf, FaTasks } from "react-icons/fa";

// Move static data outside component
const TEAM_MEMBERS = [
  { name: "John Smith", role: "Project Manager", status: "Online" },
  { name: "Sarah Johnson", role: "Site Engineer", status: "Online" },
  { name: "Mike Chen", role: "Architect", status: "Away" },
  { name: "Emily Davis", role: "Construction Manager", status: "Offline" },
];

const EMAIL_LOGS = [
  { to: "vendor@steel.com", subject: "Material Quote Request", status: "SENT", date: "Jan 25, 2026" },
  { to: "client@project.com", subject: "Weekly Progress Report", status: "SENT", date: "Jan 24, 2026" },
];

const INITIAL_DOCUMENTS = [
  { id: 1, name: "Sprint Planning Agenda.pdf", uploadedBy: "Project Manager", date: "Jan 20, 2026" },
  { id: 2, name: "Material Specifications.docx", uploadedBy: "Site Engineer", date: "Jan 18, 2026" },
  { id: 3, name: "Safety Guidelines.pdf", uploadedBy: "Safety Officer", date: "Jan 15, 2026" },
];

function CollaborationAndWorkflow() {
  const router = useRouter();
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);

  const handleNavigateToTeam = useCallback(() => {
    router.push("/team");
  }, [router]);

  return (
    <div className="space-y-8">
      <h3 className="text-xl font-bold text-gray-800 border-b-2 border-indigo-200 pb-2">
        Team & Communication
      </h3>

      {/* Team Members */}
      <div className="p-6 bg-white rounded-xl shadow-lg border-l-4 border-indigo-500">
        <div className="flex justify-between items-center mb-4">
          <p className="font-semibold text-indigo-700 text-lg flex items-center gap-2">
            <FaUsers /> Team Members
          </p>
          <button className="text-xs bg-indigo-600 text-white px-3 py-1 rounded-lg">
            + Add Member
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {TEAM_MEMBERS.map((member, i) => (
            <div
              key={i}
              className="p-3 bg-gray-50 rounded-lg border text-center"
            >
              <div className="w-12 h-12 mx-auto rounded-full bg-linear-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold mb-2">
                {member.name.charAt(0)}
              </div>
              <p className="font-medium text-gray-800 text-sm">{member.name}</p>
              <p className="text-xs text-gray-500">{member.role}</p>
              <span
                className={`text-xs px-2 py-0.5 rounded mt-1 inline-block ${
                  member.status === "Online"
                    ? "bg-green-100 text-green-700"
                    : member.status === "Away"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-gray-200 text-gray-600"
                }`}
              >
                {member.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Portal Email */}
      <div className="p-6 bg-white rounded-xl shadow-lg border-l-4 border-green-500">
        <div className="flex justify-between items-center mb-4">
          <p className="font-semibold text-green-700 text-lg flex items-center gap-2">
            <FaEnvelope /> Portal Email
          </p>
          <button className="text-xs bg-indigo-600 text-white px-3 py-1 rounded-lg">
            Compose Email
          </button>
        </div>

        {EMAIL_LOGS.length === 0 ? (
          <p className="text-xs text-gray-500">No emails sent from this portal yet.</p>
        ) : (
          <div className="space-y-2">
            {EMAIL_LOGS.map((log, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
              >
                <div>
                  <p className="font-medium text-gray-800 text-sm">{log.subject}</p>
                  <p className="text-xs text-gray-500">To: {log.to}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs px-2 py-0.5 rounded bg-green-100 text-green-700">
                    {log.status}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">{log.date}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Documents */}
      <div className="p-6 bg-white rounded-xl shadow-lg border-l-4 border-blue-500">
        <div className="flex justify-between items-center mb-4">
          <p className="font-semibold text-blue-700 text-lg flex items-center gap-2">
            <FaFileAlt /> Shared Documents
          </p>
          <button className="text-xs bg-blue-600 text-white px-3 py-1 rounded-lg">
            Upload Document
          </button>
        </div>

        <div className="space-y-2">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border hover:bg-gray-100 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <FaFilePdf className="text-red-500 text-xl" />
                <div>
                  <p className="font-medium text-gray-800 text-sm">{doc.name}</p>
                  <p className="text-xs text-gray-500">
                    By {doc.uploadedBy} • {doc.date}
                  </p>
                </div>
              </div>
              <button className="text-xs text-indigo-600 hover:underline">
                View
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Task Assignments */}
      <div className="p-6 bg-white rounded-xl shadow-lg border-l-4 border-purple-500">
        <div className="flex justify-between items-center mb-4">
          <p className="font-semibold text-purple-700 text-lg flex items-center gap-2">
            <FaTasks /> Task Assignments
          </p>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Manage and assign tasks to team members, track progress, and monitor deadlines.
        </p>
        <button
          onClick={handleNavigateToTeam}
          className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold py-2 px-4 rounded-lg transition"
        >
          Go to User Assignment Dashboard
        </button>
      </div>
    </div>
  );
}

export default memo(CollaborationAndWorkflow);
