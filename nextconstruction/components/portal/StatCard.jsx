"use client";

import { Card, CardContent } from "@/components/ui/card";
import {
  BarChart2,
  CheckCircle,
  TrendingUp,
  MessageSquare,
  DollarSign,
  Clock,
  Users,
  HardHat,
  AlertTriangle,
  FileText,
  Calendar,
  Target,
} from "lucide-react";

const iconMap = {
  BarChart2,
  CheckCircle,
  TrendingUp,
  MessageSquare,
  DollarSign,
  Clock,
  Users,
  HardHat,
  AlertTriangle,
  FileText,
  Calendar,
  Target,
};

const StatCard = ({ title, value, icon, color = "text-blue-500", bg = "bg-blue-100" }) => {
  const IconComponent = iconMap[icon] || BarChart2;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-xl ${bg}`}>
            <IconComponent className={`h-6 w-6 ${color}`} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StatCard;
