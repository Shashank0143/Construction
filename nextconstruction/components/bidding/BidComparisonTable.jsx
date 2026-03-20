"use client";

import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function BidComparisonTable({ data, isSubcontractorView = false }) {
  if (!data || data.length === 0) {
    return (
      <p className="text-gray-500 text-center py-4">No bid comparison data available.</p>
    );
  }

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return "-";
    return `$${value.toLocaleString()}`;
  };

  if (isSubcontractorView) {
    // Subcontractor view - comparing bids from multiple subcontractors
    return (
      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="font-semibold">Tender</TableHead>
              <TableHead className="font-semibold">Bid 1</TableHead>
              <TableHead className="font-semibold">Bid 2</TableHead>
              <TableHead className="font-semibold">Bid 3</TableHead>
              <TableHead className="font-semibold">Lowest Bid</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row) => (
              <TableRow key={row.id} className="hover:bg-gray-50">
                <TableCell className="font-medium">{row.tender}</TableCell>
                <TableCell>{formatCurrency(row.bid1)}</TableCell>
                <TableCell>{formatCurrency(row.bid2)}</TableCell>
                <TableCell>{formatCurrency(row.bid3)}</TableCell>
                <TableCell className="font-semibold text-green-600">
                  {formatCurrency(row.lowestBid)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  // Vendor view - comparing your bid to average
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50">
            <TableHead className="font-semibold">Tender</TableHead>
            <TableHead className="font-semibold">Your Bid</TableHead>
            <TableHead className="font-semibold">Avg. Bid</TableHead>
            <TableHead className="font-semibold">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => (
            <TableRow key={row.id} className="hover:bg-gray-50">
              <TableCell className="font-medium">{row.tender}</TableCell>
              <TableCell className={row.yourBid < row.avgBid ? "text-green-600" : "text-orange-600"}>
                {formatCurrency(row.yourBid)}
              </TableCell>
              <TableCell>{formatCurrency(row.avgBid)}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    row.status === "Awarded" || row.status === "Won"
                      ? "default"
                      : row.status === "Under Review"
                      ? "secondary"
                      : "destructive"
                  }
                  className={
                    row.status === "Awarded" || row.status === "Won"
                      ? "bg-green-100 text-green-800 hover:bg-green-100"
                      : row.status === "Under Review"
                      ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-100"
                      : ""
                  }
                >
                  {row.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
