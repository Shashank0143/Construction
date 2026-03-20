"use client";

import React from "react";
import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock } from "lucide-react";

const Reminders = () => {
  const reminders = useSelector((state) => state.crm.reminders);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Reminders</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {reminders.map((reminder) => (
            <div
              key={reminder.id}
              className="flex items-center justify-between p-3 border rounded-lg bg-muted/50"
            >
              <span>{reminder.task}</span>
              <span className="flex items-center gap-1 text-muted-foreground text-sm">
                <Clock className="h-3 w-3" />
                {reminder.time}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default Reminders;
