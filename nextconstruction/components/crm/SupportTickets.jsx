"use client";

import React from "react";
import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const SupportTickets = () => {
  const tickets = useSelector((state) => state.crm.tickets);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Support Tickets</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="flex items-center justify-between p-3 border rounded-lg bg-muted/50"
            >
              <span>{ticket.issue}</span>
              <Badge
                variant={ticket.status === "Resolved" ? "default" : "destructive"}
                className={
                  ticket.status === "Resolved"
                    ? "bg-green-100 text-green-700 hover:bg-green-100"
                    : "bg-yellow-100 text-yellow-700 hover:bg-yellow-100"
                }
              >
                {ticket.status}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default SupportTickets;
