"use client";

import React from "react";
import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star } from "lucide-react";

const FeedbackTracking = () => {
  const feedback = useSelector((state) => state.crm.feedback);

  const renderStars = (rating) => {
    return (
      <div className="flex items-center gap-0.5">
        {[...Array(5)].map((_, index) => (
          <Star
            key={index}
            className={`h-4 w-4 ${
              index < rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Feedback Tracking</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {feedback.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-3 border rounded-lg bg-muted/50"
            >
              <span className="font-medium">{item.user}</span>
              {renderStars(item.rating)}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default FeedbackTracking;
