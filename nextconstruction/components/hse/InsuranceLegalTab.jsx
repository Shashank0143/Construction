"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Trash2, FileText, Download } from "lucide-react";
import { deleteDocument } from "@/store/slices/hseSlice";
import { toast } from "sonner";
import { UploadDocumentModal } from "./DocumentModals";
import { getExpiryInfo } from "./utils";

export function InsuranceLegalTab() {
  const dispatch = useDispatch();
  const { documents, documentTypes } = useSelector((state) => state.hse);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this document?")) {
      dispatch(deleteDocument(id));
      toast.success("Document deleted!");
    }
  };

  const handleDownload = (doc) => {
    if (doc.url) {
      window.open(doc.url, "_blank");
    } else {
      toast.info("Document URL not available");
    }
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl">Insurance & Legal Documentation</CardTitle>
            <p className="text-sm text-gray-500 mt-1">
              Manage insurance policies, permits, licenses, and other legal documents.
              Track expiry dates and compliance status.
            </p>
          </div>
          <Button
            onClick={() => setIsUploadModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Upload Document
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>DOCUMENT NAME</TableHead>
                <TableHead>TYPE</TableHead>
                <TableHead>PROJECT</TableHead>
                <TableHead>EXPIRY / STATUS</TableHead>
                <TableHead className="text-right">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                    No documents uploaded
                  </TableCell>
                </TableRow>
              ) : (
                documents.map((doc) => {
                  const expiryInfo = getExpiryInfo(doc.expiry);
                  return (
                    <TableRow key={doc.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-gray-400" />
                          <span className="font-medium">{doc.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>{doc.type}</TableCell>
                      <TableCell>{doc.project}</TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          {expiryInfo.badge}
                          <span className="text-xs text-gray-500">
                            Expires: {doc.expiry}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDownload(doc)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(doc.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <UploadDocumentModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        documentTypes={documentTypes}
      />
    </>
  );
}
