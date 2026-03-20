"use client";

import React from "react";
import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

const LeadAutoFetch = () => {
  const leads = useSelector((state) => state.crm.leads);

  const getSourceColor = (source) => {
    switch (source) {
      case "Facebook Ad":
        return "bg-blue-100 text-blue-700";
      case "Google Ads":
        return "bg-red-100 text-red-700";
      case "Instagram":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Lead Auto Fetch</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[200px]">
          <div className="space-y-2">
            {leads.map((lead) => (
              <div
                key={lead.id}
                className="flex items-center justify-between p-3 border rounded-lg bg-muted/50"
              >
                <span className="font-medium">{lead.name}</span>
                <Badge className={getSourceColor(lead.source)} variant="secondary">
                  {lead.source}
                </Badge>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default LeadAutoFetch;
