"use client";

import React from "react";
import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const FollowUps = () => {
  const followUps = useSelector((state) => state.crm.followUps);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Follow Ups</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {followUps.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-3 border rounded-lg bg-muted/50"
            >
              <span className="font-medium">{item.name}</span>
              <span className="text-muted-foreground text-sm">
                {item.lastContact}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default FollowUps;
