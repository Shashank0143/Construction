"use client";

import { useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Upload,
  FileText,
  Share2,
  Image,
  FolderOpen,
  FileCheck,
  RefreshCw,
  Download,
  Eye,
  Mail,
  Calendar,
  User,
  File,
  Folder,
} from "lucide-react";
import {
  addFile,
  updateFileVersion,
  deleteFile,
  shareFile,
  removeSharedAccess,
  addBlueprint,
  deleteBlueprint,
  addDocument,
  bumpDocumentVersion,
  deleteDocument,
  addTTPLFormat,
  deleteTTPLFormat,
} from "@/store/slices/documentsSlice";
import { toast } from "sonner";

export default function DocumentManagementPage() {
  const dispatch = useDispatch();
  const {
    files,
    sharedFiles,
    blueprints,
    documents,
    ttplFormats,
    formatTypes,
    blueprintCategories,
    documentCategories,
  } = useSelector((state) => state.documents);
  const { activeProject } = useSelector((state) => state.projects);

  const [mainTab, setMainTab] = useState("storage");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal states
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isDocumentModalOpen, setIsDocumentModalOpen] = useState(false);
  const [isTTPLModalOpen, setIsTTPLModalOpen] = useState(false);

  const [selectedFileForShare, setSelectedFileForShare] = useState(null);

  // Form states
  const [shareForm, setShareForm] = useState({
    email: "",
    accessType: "View",
  });

  const [documentForm, setDocumentForm] = useState({
    title: "",
    description: "",
    category: "Technical",
    status: "Draft",
  });

  const [ttplForm, setTTPLForm] = useState({
    format: "RFI",
    title: "",
    fileName: "",
    project: "",
    status: "Open",
  });

  // File input refs
  const fileInputRef = useRef(null);
  const blueprintInputRef = useRef(null);

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  // Status badge helper
  const getStatusBadge = (status) => {
    const styles = {
      Active: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      Draft: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      Open: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      Closed: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
      Submitted: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
      View: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      Edit: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
    };
    return <Badge className={styles[status] || styles.Draft}>{status}</Badge>;
  };

  // File upload handler
  const handleFileUpload = (e) => {
    const uploadedFiles = Array.from(e.target.files);
    uploadedFiles.forEach((file) => {
      dispatch(
        addFile({
          name: file.name,
          size: (file.size / 1024).toFixed(2) + " KB",
          type: file.type || "unknown",
          uploadedBy: "Admin",
        })
      );
    });
    toast.success(`${uploadedFiles.length} file(s) uploaded successfully!`);
    e.target.value = "";
  };

  // Blueprint upload handler
  const handleBlueprintUpload = (e) => {
    const uploadedFiles = Array.from(e.target.files);
    uploadedFiles.forEach((file) => {
      dispatch(
        addBlueprint({
          name: file.name,
          preview: URL.createObjectURL(file),
          project: "General",
          category: "Other",
        })
      );
    });
    toast.success(`${uploadedFiles.length} blueprint(s) uploaded successfully!`);
    e.target.value = "";
  };

  // Share file handler
  const openShareModal = (file) => {
    setSelectedFileForShare(file);
    setShareForm({ email: "", accessType: "View" });
    setIsShareModalOpen(true);
  };

  const handleShareFile = () => {
    if (!shareForm.email) {
      toast.error("Please enter an email address");
      return;
    }
    dispatch(
      shareFile({
        fileId: selectedFileForShare.id,
        fileName: selectedFileForShare.name,
        sharedWith: shareForm.email,
        sharedBy: "Admin",
        accessType: shareForm.accessType,
      })
    );
    toast.success(`File shared with ${shareForm.email}`);
    setIsShareModalOpen(false);
  };

  // Document handlers
  const openDocumentModal = () => {
    setDocumentForm({
      title: "",
      description: "",
      category: "Technical",
      status: "Draft",
    });
    setIsDocumentModalOpen(true);
  };

  const handleAddDocument = () => {
    if (!documentForm.title) {
      toast.error("Please enter a title");
      return;
    }
    dispatch(addDocument(documentForm));
    toast.success("Document created successfully!");
    setIsDocumentModalOpen(false);
  };

  // TTPL Format handlers
  const openTTPLModal = () => {
    setTTPLForm({
      format: "RFI",
      title: "",
      fileName: "",
      project: "",
      status: "Open",
    });
    setIsTTPLModalOpen(true);
  };

  const handleAddTTPL = () => {
    if (!ttplForm.title) {
      toast.error("Please enter a title");
      return;
    }
    dispatch(addTTPLFormat(ttplForm));
    toast.success("TTPL format entry added successfully!");
    setIsTTPLModalOpen(false);
  };

  // Filtered lists
  const filteredFiles = files.filter(
    (f) =>
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredBlueprints = blueprints.filter(
    (b) =>
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.project.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDocuments = documents.filter(
    (d) =>
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredTTPL = ttplFormats.filter(
    (t) =>
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.format.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Stats
  const totalFiles = files.length;
  const totalBlueprints = blueprints.length;
  const totalDocuments = documents.length;
  const totalShared = sharedFiles.length;

  return (
    <MainLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FolderOpen className="h-8 w-8 text-blue-600" />
              Document Management
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Manage files, blueprints, and document formats
            </p>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Files</p>
                  <p className="text-2xl font-bold text-blue-600">{totalFiles}</p>
                </div>
                <File className="h-8 w-8 text-blue-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Blueprints</p>
                  <p className="text-2xl font-bold text-green-600">{totalBlueprints}</p>
                </div>
                <Image className="h-8 w-8 text-green-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Documents</p>
                  <p className="text-2xl font-bold text-orange-600">{totalDocuments}</p>
                </div>
                <FileText className="h-8 w-8 text-orange-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Shared Files</p>
                  <p className="text-2xl font-bold text-purple-600">{totalShared}</p>
                </div>
                <Share2 className="h-8 w-8 text-purple-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs value={mainTab} onValueChange={setMainTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="storage" className="flex items-center gap-2">
              <Folder className="h-4 w-4" />
              Document Storage
            </TabsTrigger>
            <TabsTrigger value="sharing" className="flex items-center gap-2">
              <Share2 className="h-4 w-4" />
              File Sharing
            </TabsTrigger>
            <TabsTrigger value="blueprints" className="flex items-center gap-2">
              <Image className="h-4 w-4" />
              Blueprint Management
            </TabsTrigger>
            <TabsTrigger value="manager" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Document Manager
            </TabsTrigger>
            <TabsTrigger value="ttpl" className="flex items-center gap-2">
              <FileCheck className="h-4 w-4" />
              TTPL Formats
            </TabsTrigger>
          </TabsList>

          {/* Document Storage Tab */}
          <TabsContent value="storage" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Document Storage</CardTitle>
                <Button onClick={() => fileInputRef.current?.click()} className="bg-blue-600 hover:bg-blue-700">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Files
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Version</TableHead>
                      <TableHead>Uploaded At</TableHead>
                      <TableHead>Uploaded By</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredFiles.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                          No files uploaded
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredFiles.map((file) => (
                        <TableRow key={file.id}>
                          <TableCell className="font-medium flex items-center gap-2">
                            <FileText className="h-4 w-4 text-blue-600" />
                            {file.name}
                          </TableCell>
                          <TableCell>{file.type}</TableCell>
                          <TableCell>{file.size}</TableCell>
                          <TableCell>
                            <Badge variant="outline">v{file.version}</Badge>
                          </TableCell>
                          <TableCell>{file.uploadedAt}</TableCell>
                          <TableCell>{file.uploadedBy}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  dispatch(updateFileVersion(file.id));
                                  toast.success("New version added!");
                                }}
                              >
                                <RefreshCw className="h-4 w-4 mr-1" />
                                New Version
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => openShareModal(file)}>
                                <Share2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-600"
                                onClick={() => {
                                  dispatch(deleteFile(file.id));
                                  toast.success("File deleted!");
                                }}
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
              </CardContent>
            </Card>
          </TabsContent>

          {/* File Sharing Tab */}
          <TabsContent value="sharing" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Files to Share */}
              <Card>
                <CardHeader>
                  <CardTitle>Available Files</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {files.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">No files available</p>
                    ) : (
                      files.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                        >
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-blue-600" />
                            <div>
                              <p className="font-medium">{file.name}</p>
                              <p className="text-sm text-gray-500">{file.size}</p>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => openShareModal(file)}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            <Share2 className="h-4 w-4 mr-1" />
                            Share
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Shared Files List */}
              <Card>
                <CardHeader>
                  <CardTitle>Shared Files</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {sharedFiles.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">No shared files</p>
                    ) : (
                      sharedFiles.map((share) => (
                        <div
                          key={share.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div>
                            <p className="font-medium">{share.fileName}</p>
                            <p className="text-sm text-gray-500 flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {share.sharedWith}
                            </p>
                            <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                              <Calendar className="h-3 w-3" />
                              {share.sharedAt} • {getStatusBadge(share.accessType)}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-600"
                            onClick={() => {
                              dispatch(removeSharedAccess(share.id));
                              toast.success("Access removed!");
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Blueprint Management Tab */}
          <TabsContent value="blueprints" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Blueprint Management</CardTitle>
                <Button onClick={() => blueprintInputRef.current?.click()} className="bg-blue-600 hover:bg-blue-700">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Blueprints
                </Button>
                <input
                  ref={blueprintInputRef}
                  type="file"
                  accept=".pdf,image/*,.dwg"
                  multiple
                  onChange={handleBlueprintUpload}
                  className="hidden"
                />
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredBlueprints.length === 0 ? (
                    <div className="col-span-full text-center text-gray-500 py-8">
                      No blueprints uploaded
                    </div>
                  ) : (
                    filteredBlueprints.map((blueprint) => (
                      <Card key={blueprint.id} className="overflow-hidden">
                        <div className="h-48 bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                          {blueprint.preview?.startsWith("blob:") ? (
                            <img
                              src={blueprint.preview}
                              alt={blueprint.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          ) : (
                            <Image className="h-16 w-16 text-gray-400" />
                          )}
                        </div>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium truncate">{blueprint.name}</p>
                              <p className="text-sm text-gray-500">{blueprint.project}</p>
                              <p className="text-xs text-gray-400 mt-1">
                                {blueprint.category} • {blueprint.uploadedAt}
                              </p>
                            </div>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon">
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-600"
                                onClick={() => {
                                  dispatch(deleteBlueprint(blueprint.id));
                                  toast.success("Blueprint deleted!");
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Document Manager Tab */}
          <TabsContent value="manager" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Document Manager</CardTitle>
                <Button onClick={openDocumentModal} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Document
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredDocuments.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">No documents created</div>
                  ) : (
                    filteredDocuments.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                      >
                        <div className="flex items-start gap-4">
                          <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                            <FileText className="h-6 w-6 text-blue-600" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{doc.title}</p>
                              <Badge variant="outline">v{doc.version}</Badge>
                              {getStatusBadge(doc.status)}
                            </div>
                            <p className="text-sm text-gray-500 mt-1">{doc.description}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                              <span className="flex items-center gap-1">
                                <Folder className="h-3 w-3" />
                                {doc.category}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {doc.createdAt}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              dispatch(bumpDocumentVersion(doc.id));
                              toast.success("New version created!");
                            }}
                          >
                            <RefreshCw className="h-4 w-4 mr-1" />
                            New Version
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-600"
                            onClick={() => {
                              dispatch(deleteDocument(doc.id));
                              toast.success("Document deleted!");
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TTPL Formats Tab */}
          <TabsContent value="ttpl" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>TTPL Formats</CardTitle>
                <Button onClick={openTTPLModal} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Entry
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Format</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>File Name</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created At</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTTPL.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                          No TTPL format entries
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredTTPL.map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell>
                            <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                              {entry.format}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">{entry.title}</TableCell>
                          <TableCell className="text-gray-500">{entry.fileName || "-"}</TableCell>
                          <TableCell>{entry.project || "-"}</TableCell>
                          <TableCell>{getStatusBadge(entry.status)}</TableCell>
                          <TableCell>{entry.createdAt}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon">
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-600"
                                onClick={() => {
                                  dispatch(deleteTTPLFormat(entry.id));
                                  toast.success("Entry deleted!");
                                }}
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
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Share File Modal */}
        <Dialog open={isShareModalOpen} onOpenChange={setIsShareModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Share File</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {selectedFileForShare && (
                <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center gap-3">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <span className="font-medium">{selectedFileForShare.name}</span>
                </div>
              )}
              <div className="space-y-2">
                <Label>Email Address</Label>
                <Input
                  type="email"
                  placeholder="Enter email address"
                  value={shareForm.email}
                  onChange={(e) => setShareForm({ ...shareForm, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Access Type</Label>
                <Select
                  value={shareForm.accessType}
                  onValueChange={(v) => setShareForm({ ...shareForm, accessType: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="View">View Only</SelectItem>
                    <SelectItem value="Edit">Edit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsShareModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleShareFile} className="bg-blue-600 hover:bg-blue-700">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Create Document Modal */}
        <Dialog open={isDocumentModalOpen} onOpenChange={setIsDocumentModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Document</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  placeholder="Document title"
                  value={documentForm.title}
                  onChange={(e) => setDocumentForm({ ...documentForm, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  placeholder="Short description"
                  value={documentForm.description}
                  onChange={(e) => setDocumentForm({ ...documentForm, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={documentForm.category}
                    onValueChange={(v) => setDocumentForm({ ...documentForm, category: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {documentCategories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={documentForm.status}
                    onValueChange={(v) => setDocumentForm({ ...documentForm, status: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Draft">Draft</SelectItem>
                      <SelectItem value="Active">Active</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDocumentModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddDocument} className="bg-blue-600 hover:bg-blue-700">
                Create Document
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* TTPL Format Modal */}
        <Dialog open={isTTPLModalOpen} onOpenChange={setIsTTPLModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add TTPL Format Entry</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Format Type</Label>
                  <Select
                    value={ttplForm.format}
                    onValueChange={(v) => setTTPLForm({ ...ttplForm, format: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {formatTypes.map((f) => (
                        <SelectItem key={f} value={f}>
                          {f}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={ttplForm.status}
                    onValueChange={(v) => setTTPLForm({ ...ttplForm, status: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Open">Open</SelectItem>
                      <SelectItem value="Submitted">Submitted</SelectItem>
                      <SelectItem value="Closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  placeholder="Entry title"
                  value={ttplForm.title}
                  onChange={(e) => setTTPLForm({ ...ttplForm, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>File Name</Label>
                <Input
                  placeholder="Associated file name (optional)"
                  value={ttplForm.fileName}
                  onChange={(e) => setTTPLForm({ ...ttplForm, fileName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Project</Label>
                <Input
                  placeholder="Related project (optional)"
                  value={ttplForm.project}
                  onChange={(e) => setTTPLForm({ ...ttplForm, project: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsTTPLModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddTTPL} className="bg-blue-600 hover:bg-blue-700">
                Add Entry
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
