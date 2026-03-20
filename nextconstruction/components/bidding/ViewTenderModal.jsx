"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function ViewTenderModal({ isOpen, onClose, tender }) {
  if (!tender) return null;

  const getStatusBadge = (status) => {
    const statusStyles = {
      Submitted: "bg-green-100 text-green-800",
      Draft: "bg-yellow-100 text-yellow-800",
      Awarded: "bg-blue-100 text-blue-800",
      Open: "bg-green-100 text-green-800",
      Closed: "bg-red-100 text-red-800",
    };
    
    return (
      <Badge className={`${statusStyles[status] || "bg-gray-100 text-gray-800"} hover:${statusStyles[status]}`}>
        {status}
      </Badge>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Tender Details</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-gray-500">Tender Name</h4>
            <p className="text-lg text-gray-800 font-medium">{tender.name}</p>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-500">Status</h4>
            <div className="mt-1">{getStatusBadge(tender.status)}</div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-500">Deadline</h4>
            <p className="text-lg text-gray-800">{tender.deadline}</p>
          </div>
          
          {tender.bidCount !== undefined && (
            <div>
              <h4 className="text-sm font-medium text-gray-500">Bids Received</h4>
              <p className="text-lg text-gray-800">{tender.bidCount}</p>
            </div>
          )}
          
          {tender.awardedTo && (
            <div>
              <h4 className="text-sm font-medium text-gray-500">Awarded To</h4>
              <p className="text-lg text-gray-800">{tender.awardedTo}</p>
            </div>
          )}
          
          <div>
            <h4 className="text-sm font-medium text-gray-500">Description</h4>
            <p className="text-gray-700 mt-1">
              {tender.description || "No description provided for this tender."}
            </p>
          </div>
        </div>
        
        <DialogFooter>
          <Button onClick={onClose} className="bg-blue-500 hover:bg-blue-600">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
