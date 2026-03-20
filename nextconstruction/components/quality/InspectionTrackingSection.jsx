"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Eye, Trash2 } from "lucide-react";
import {
  deleteChecklist,
  deleteRfi,
  deleteMir,
  deleteTestingLog,
} from "@/store/slices/qualitySlice";
import { toast } from "sonner";
import {
  AddChecklistModal,
  UpdateChecklistModal,
  AddRFIModal,
  UpdateRFIModal,
  AddMIRModal,
  UpdateMIRModal,
  AddTestingLogModal,
  UpdateTestingLogModal,
} from "./InspectionModals";
import {
  getChecklistStatusBadge,
  getRFIStatusBadge,
  getMIRStatusBadge,
  getTestingResultBadge,
} from "./utils";

export function InspectionTrackingSection() {
  const dispatch = useDispatch();
  const {
    checklists,
    rfis,
    mirs,
    testingLogs,
    checklistStatuses,
    rfiStatuses,
    mirStatuses,
    testingStatuses,
  } = useSelector((state) => state.quality);

  const [activeTab, setActiveTab] = useState("checklists");

  // Checklist modals
  const [isChecklistAddOpen, setIsChecklistAddOpen] = useState(false);
  const [isChecklistUpdateOpen, setIsChecklistUpdateOpen] = useState(false);
  const [currentChecklist, setCurrentChecklist] = useState(null);

  // RFI modals
  const [isRfiAddOpen, setIsRfiAddOpen] = useState(false);
  const [isRfiUpdateOpen, setIsRfiUpdateOpen] = useState(false);
  const [currentRfi, setCurrentRfi] = useState(null);

  // MIR modals
  const [isMirAddOpen, setIsMirAddOpen] = useState(false);
  const [isMirUpdateOpen, setIsMirUpdateOpen] = useState(false);
  const [currentMir, setCurrentMir] = useState(null);

  // Testing modals
  const [isTestingAddOpen, setIsTestingAddOpen] = useState(false);
  const [isTestingUpdateOpen, setIsTestingUpdateOpen] = useState(false);
  const [currentTest, setCurrentTest] = useState(null);

  const handleDeleteChecklist = (id) => {
    if (window.confirm("Delete this checklist?")) {
      dispatch(deleteChecklist(id));
      toast.success("Checklist deleted!");
    }
  };

  const handleDeleteRfi = (id) => {
    if (window.confirm("Delete this RFI?")) {
      dispatch(deleteRfi(id));
      toast.success("RFI deleted!");
    }
  };

  const handleDeleteMir = (id) => {
    if (window.confirm("Delete this MIR?")) {
      dispatch(deleteMir(id));
      toast.success("MIR deleted!");
    }
  };

  const handleDeleteTestingLog = (id) => {
    if (window.confirm("Delete this test log?")) {
      dispatch(deleteTestingLog(id));
      toast.success("Test log deleted!");
    }
  };

  const getAddButton = () => {
    switch (activeTab) {
      case "checklists":
        return (
          <Button onClick={() => setIsChecklistAddOpen(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Add Checklist
          </Button>
        );
      case "rfi":
        return (
          <Button onClick={() => setIsRfiAddOpen(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Add RFI
          </Button>
        );
      case "mir":
        return (
          <Button onClick={() => setIsMirAddOpen(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Add MIR
          </Button>
        );
      case "testing":
        return (
          <Button onClick={() => setIsTestingAddOpen(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Add Test Log
          </Button>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl">3. Inspection Tracking & Reports</CardTitle>
          {getAddButton()}
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4 mb-4">
              <TabsTrigger value="checklists">Checklists</TabsTrigger>
              <TabsTrigger value="rfi">RFI</TabsTrigger>
              <TabsTrigger value="mir">MIR</TabsTrigger>
              <TabsTrigger value="testing">Testing Logs</TabsTrigger>
            </TabsList>

            {/* Checklists Tab */}
            <TabsContent value="checklists">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>NAME</TableHead>
                    <TableHead>STATUS</TableHead>
                    <TableHead className="text-right">ACTIONS</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {checklists.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-gray-500 py-8">
                        No checklists
                      </TableCell>
                    </TableRow>
                  ) : (
                    checklists.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.id}</TableCell>
                        <TableCell>{item.name}</TableCell>
                        <TableCell>{getChecklistStatusBadge(item.status)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setCurrentChecklist(item);
                                setIsChecklistUpdateOpen(true);
                              }}
                              className="text-blue-600"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteChecklist(item.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TabsContent>

            {/* RFI Tab */}
            <TabsContent value="rfi">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>SUBJECT</TableHead>
                    <TableHead>DATE</TableHead>
                    <TableHead>STATUS</TableHead>
                    <TableHead className="text-right">ACTIONS</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rfis.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                        No RFIs
                      </TableCell>
                    </TableRow>
                  ) : (
                    rfis.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.id}</TableCell>
                        <TableCell>{item.subject}</TableCell>
                        <TableCell>{item.date}</TableCell>
                        <TableCell>{getRFIStatusBadge(item.status)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setCurrentRfi(item);
                                setIsRfiUpdateOpen(true);
                              }}
                              className="text-blue-600"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteRfi(item.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TabsContent>

            {/* MIR Tab */}
            <TabsContent value="mir">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>MATERIAL</TableHead>
                    <TableHead>DATE</TableHead>
                    <TableHead>STATUS</TableHead>
                    <TableHead className="text-right">ACTIONS</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mirs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                        No MIRs
                      </TableCell>
                    </TableRow>
                  ) : (
                    mirs.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.id}</TableCell>
                        <TableCell>{item.material}</TableCell>
                        <TableCell>{item.date}</TableCell>
                        <TableCell>{getMIRStatusBadge(item.status)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setCurrentMir(item);
                                setIsMirUpdateOpen(true);
                              }}
                              className="text-blue-600"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteMir(item.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TabsContent>

            {/* Testing Logs Tab */}
            <TabsContent value="testing">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>TEST NAME</TableHead>
                    <TableHead>DATE</TableHead>
                    <TableHead>RESULT</TableHead>
                    <TableHead className="text-right">ACTIONS</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {testingLogs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                        No testing logs
                      </TableCell>
                    </TableRow>
                  ) : (
                    testingLogs.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.id}</TableCell>
                        <TableCell>{item.testName}</TableCell>
                        <TableCell>{item.date}</TableCell>
                        <TableCell>{getTestingResultBadge(item.result)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setCurrentTest(item);
                                setIsTestingUpdateOpen(true);
                              }}
                              className="text-blue-600"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteTestingLog(item.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Checklist Modals */}
      <AddChecklistModal isOpen={isChecklistAddOpen} onClose={() => setIsChecklistAddOpen(false)} />
      <UpdateChecklistModal
        isOpen={isChecklistUpdateOpen}
        onClose={() => setIsChecklistUpdateOpen(false)}
        checklist={currentChecklist}
        checklistStatuses={checklistStatuses}
      />

      {/* RFI Modals */}
      <AddRFIModal isOpen={isRfiAddOpen} onClose={() => setIsRfiAddOpen(false)} />
      <UpdateRFIModal
        isOpen={isRfiUpdateOpen}
        onClose={() => setIsRfiUpdateOpen(false)}
        rfi={currentRfi}
        rfiStatuses={rfiStatuses}
      />

      {/* MIR Modals */}
      <AddMIRModal isOpen={isMirAddOpen} onClose={() => setIsMirAddOpen(false)} />
      <UpdateMIRModal
        isOpen={isMirUpdateOpen}
        onClose={() => setIsMirUpdateOpen(false)}
        mir={currentMir}
        mirStatuses={mirStatuses}
      />

      {/* Testing Modals */}
      <AddTestingLogModal isOpen={isTestingAddOpen} onClose={() => setIsTestingAddOpen(false)} />
      <UpdateTestingLogModal
        isOpen={isTestingUpdateOpen}
        onClose={() => setIsTestingUpdateOpen(false)}
        testLog={currentTest}
        testingStatuses={testingStatuses}
      />
    </>
  );
}
