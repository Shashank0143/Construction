"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Briefcase,
  Calendar,
  Download,
  ExternalLink,
  MessageSquare,
  Send,
  FileText,
  CheckCircle,
  Clock,
  ChevronRight,
} from "lucide-react";
import StatCard from "./StatCard";
import { getMilestoneStatusBadge, getReportTypeBadge, formatDate } from "./utils";
import { addFeedback } from "@/store/slices/portalSlice";

// Milestone Timeline Component
const MilestoneTimeline = ({ milestones }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-indigo-500" />
          Project Milestones
        </CardTitle>
        <CardDescription>Track your project progress and upcoming deliverables</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="relative border-l-2 border-indigo-200 pl-6 space-y-6">
            {milestones.map((milestone, index) => (
              <div key={milestone.id} className="relative">
                {/* Timeline dot */}
                <div
                  className={`absolute -left-[31px] w-4 h-4 rounded-full border-2 ${
                    milestone.status === "Completed"
                      ? "bg-green-500 border-green-500"
                      : milestone.status === "In Progress"
                      ? "bg-yellow-500 border-yellow-500"
                      : "bg-gray-200 border-gray-300"
                  }`}
                />
                
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{milestone.name}</h4>
                        {getMilestoneStatusBadge(milestone.status)}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{milestone.detail}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>Due: {formatDate(milestone.date)}</span>
                      </div>
                    </div>
                    {milestone.status === "Completed" && (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

// Transparent Reporting Component
const TransparentReporting = ({ reports }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-indigo-500" />
          Reports & Documents
        </CardTitle>
        <CardDescription>Access your project reports and documentation</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report.id}
              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 rounded-lg">
                  <FileText className="h-4 w-4 text-indigo-600" />
                </div>
                <div>
                  <p className="font-medium text-sm">{report.name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{formatDate(report.date)}</span>
                    {getReportTypeBadge(report.type)}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" title="Download">
                  <Download className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" title="View">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
        {reports.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No reports available yet.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Feedback Submission Component
const FeedbackSubmission = () => {
  const dispatch = useDispatch();
  const [feedback, setFeedback] = useState("");

  const handleSubmit = () => {
    if (feedback.trim()) {
      dispatch(addFeedback(feedback));
      setFeedback("");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-indigo-500" />
          Submit Feedback
        </CardTitle>
        <CardDescription>Share your thoughts, concerns, or suggestions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Textarea
            placeholder="Enter your feedback here..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="min-h-[120px]"
          />
          <Button onClick={handleSubmit} className="w-full" disabled={!feedback.trim()}>
            <Send className="h-4 w-4 mr-2" />
            Submit Feedback
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Main Client Portal Component
const ClientPortal = () => {
  const { clientInfo, clientKpis, milestones, clientReports } = useSelector((state) => state.portal);

  return (
    <div className="space-y-6">
      {/* Client Info Header */}
      <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <Briefcase className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{clientInfo.clientName}</h2>
              <p className="text-white/80">{clientInfo.currentProject}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {clientKpis.map((kpi) => (
          <StatCard key={kpi.id} {...kpi} />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Milestones */}
        <MilestoneTimeline milestones={milestones} />

        {/* Right Column */}
        <div className="space-y-6">
          {/* Reports */}
          <TransparentReporting reports={clientReports} />

          {/* Feedback */}
          <FeedbackSubmission />
        </div>
      </div>
    </div>
  );
};

export default ClientPortal;
