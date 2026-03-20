"use client";

import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { toggleNotification } from "@/store/slices/crmSlice";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const NotificationsConfig = () => {
  const dispatch = useDispatch();
  const notifications = useSelector((state) => state.crm.notifications);

  const settings = [
    { key: "newLead", label: "New Lead Alerts" },
    { key: "followUpReminder", label: "Follow-up Reminders" },
    { key: "ticketUpdates", label: "Ticket Updates" },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Notification Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {settings.map((setting) => (
            <div
              key={setting.key}
              className="flex items-center justify-between p-3 border rounded-lg"
            >
              <Label htmlFor={setting.key} className="cursor-pointer">
                {setting.label}
              </Label>
              <Switch
                id={setting.key}
                checked={notifications[setting.key]}
                onCheckedChange={() => dispatch(toggleNotification(setting.key))}
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default NotificationsConfig;
