"use client";

import { useState, useRef, useEffect, useMemo, useCallback, memo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaTachometerAlt,
  FaProjectDiagram,
  FaUsers,
  FaTruck,
  FaFileInvoice,
  FaChartLine,
  FaCog,
  FaSignOutAlt,
  FaBuilding,
  FaTasks,
  FaBoxes,
  FaCreditCard,
  FaHistory,
  FaQuestionCircle,
  FaUserCog,
  FaClipboardList,
  FaFolderOpen,
  FaSitemap,
  FaChevronDown,
  FaEdit,
  FaTrash,
  FaPlus,
  FaChevronRight,
  FaHandshake,
  FaShoppingCart,
  FaTools,
  FaHeartbeat,
  FaCheckCircle,
  FaDollarSign,
  FaTimes,
  FaUserClock,
} from "react-icons/fa";
import { toggleSidebar, setMobileMenuOpen } from "@/store/slices/uiSlice";
import { logout } from "@/store/slices/authSlice";
import {
  setActiveProject,
  addProject,
  updateProject,
  deleteProject,
  fetchProjects,
  createProjectAsync,
  deleteProjectAsync,
  updateProjectAsync,
} from "@/store/slices/projectsSlice";
import {
  setActiveDepartment,
  fetchDepartments,
  createDepartmentAsync,
  updateDepartmentAsync,
  deleteDepartmentAsync,
  clearDepartments,
} from "@/store/slices/departmentsSlice";
import {
  setActiveUnit,
  fetchUnits,
  createUnitAsync,
  updateUnitAsync,
  deleteUnitAsync,
  clearUnits,
} from "@/store/slices/unitsSlice";
import { ProjectFormModal, ConfirmModal, DepartmentFormModal, UnitFormModal } from "@/components/common";

// Role-based menu configuration matching ttlplanix Admin sidebar
const menuConfig = {
  superadmin: [
    { title: "Dashboard", icon: FaTachometerAlt, path: "/" },
    { title: "My Attendance", icon: FaUserClock, path: "/user-dashboard" },
    { title: "Project Management", icon: FaChartLine, path: "/projects" },
    { title: "Users", icon: FaUserCog, path: "/team" },
    { title: "Bidding", icon: FaHandshake, path: "/bidding" },
    { title: "Inventory Management", icon: FaShoppingCart, path: "/inventory" },
    { title: "Sales & Billing", icon: FaUsers, path: "/sales" },
    { title: "Purchase Management", icon: FaTruck, path: "/purchase" },
    { title: "Contract Management", icon: FaClipboardList, path: "/contracts" },
    { title: "Equipment Management", icon: FaTools, path: "/equipment" },
    { title: "Document Management", icon: FaFolderOpen, path: "/documents" },
    { title: "HR & Payroll", icon: FaUsers, path: "/hr" },
    { title: "Health & Safety", icon: FaHeartbeat, path: "/safety" },
    { title: "Client & Vendor Portal", icon: FaUserCog, path: "/portal" },
    { title: "Quality Control", icon: FaCheckCircle, path: "/quality" },
    { title: "Finance & Account Report", icon: FaDollarSign, path: "/finance" },
    { title: "CRM", icon: FaProjectDiagram, path: "/crm" },
  ],
  admin: [
    { title: "Dashboard", icon: FaTachometerAlt, path: "/" },
    { title: "My Attendance", icon: FaUserClock, path: "/user-dashboard" },
    { title: "Project Management", icon: FaChartLine, path: "/projects" },
    { title: "Users", icon: FaUserCog, path: "/team" },
    { title: "Bidding", icon: FaHandshake, path: "/bidding" },
    { title: "Inventory Management", icon: FaShoppingCart, path: "/inventory" },
    { title: "Sales & Billing", icon: FaUsers, path: "/sales" },
    { title: "Purchase Management", icon: FaTruck, path: "/purchase" },
    { title: "Contract Management", icon: FaClipboardList, path: "/contracts" },
    { title: "Equipment Management", icon: FaTools, path: "/equipment" },
    { title: "Document Management", icon: FaFolderOpen, path: "/documents" },
    { title: "HR & Payroll", icon: FaUsers, path: "/hr" },
    { title: "Health & Safety", icon: FaHeartbeat, path: "/safety" },
    { title: "Client & Vendor Portal", icon: FaUserCog, path: "/portal" },
    { title: "Quality Control", icon: FaCheckCircle, path: "/quality" },
    { title: "Finance & Account Report", icon: FaDollarSign, path: "/finance" },
    { title: "CRM", icon: FaProjectDiagram, path: "/crm" },
  ],
  worker: [
    { title: "My Attendance", icon: FaUserClock, path: "/user-dashboard" },
    { title: "My Tasks", icon: FaTasks, path: "/tasks" },
    { title: "Recent Activity", icon: FaHistory, path: "/recent" },
    { title: "Help & Support", icon: FaQuestionCircle, path: "/help" },
  ],
  subcontractor: [
    { title: "Dashboard", icon: FaBoxes, path: "/subcontractor" },
    { title: "DPR Sheet", icon: FaBuilding, path: "/subcontractor/dprsheet" },
    { title: "Project Reports", icon: FaClipboardList, path: "/subcontractor/projectreports" },
    { title: "Material Deliveries", icon: FaTruck, path: "/subcontractor/material" },
    { title: "Payments", icon: FaCreditCard, path: "/subcontractor/payments" },
    { title: "Work Schedule", icon: FaTasks, path: "/subcontractor/work" },
    { title: "Reports", icon: FaChartLine, path: "/subcontractor/subreports" },
    { title: "BOQ", icon: FaBoxes, path: "/subcontractor/boq" },
    { title: "Recent Activity", icon: FaHistory, path: "/subcontractor/recent" },
    { title: "Help & Support", icon: FaQuestionCircle, path: "/subcontractor/help" },
    { title: "Profile", icon: FaUserCog, path: "/subcontractor/subprofile" },
  ],
  supplier: [
    { title: "Dashboard", icon: FaTachometerAlt, path: "/supplier" },
    { title: "Purchase & Procurement", icon: FaTruck, path: "/supplier/purchase" },
    { title: "Deliveries", icon: FaTruck, path: "/supplier/deliveries" },
    { title: "Invoices", icon: FaFileInvoice, path: "/supplier/invoices" },
    { title: "Notifications", icon: FaUsers, path: "/supplier/notification" },
    { title: "Reports", icon: FaChartLine, path: "/supplier/reports" },
    { title: "Profile", icon: FaUserCog, path: "/supplier/profile" },
  ],
};

export default function Sidebar({ role = "admin" }) {
  const dispatch = useDispatch();
  const pathname = usePathname();
  const { sidebarOpen, mobileMenuOpen } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);
  const { projects, activeProject } = useSelector((state) => state.projects);
  const { departments, activeDepartment } = useSelector((state) => state.departments);
  const { units, activeUnit } = useSelector((state) => state.units);

  // Local state for dropdowns and settings popup
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [unitsOpen, setUnitsOpen] = useState(false);
  const [departmentsOpen, setDepartmentsOpen] = useState(false);
  const [expandedUnits, setExpandedUnits] = useState({});
  const settingsRef = useRef(null);

  // Modal states - Projects
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProjectId, setDeletingProjectId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Modal states - Units
  const [showUnitModal, setShowUnitModal] = useState(false);
  const [showDeleteUnitModal, setShowDeleteUnitModal] = useState(false);
  const [editingUnit, setEditingUnit] = useState(null);
  const [deletingUnitId, setDeletingUnitId] = useState(null);
  const [deleteUnitLoading, setDeleteUnitLoading] = useState(false);
  const [unitLoading, setUnitLoading] = useState(false);

  // Modal states - Departments
  const [showDepartmentModal, setShowDepartmentModal] = useState(false);
  const [showDeleteDeptModal, setShowDeleteDeptModal] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [deletingDeptId, setDeletingDeptId] = useState(null);
  const [deleteDeptLoading, setDeleteDeptLoading] = useState(false);
  const [deptLoading, setDeptLoading] = useState(false);
  const [creatingDeptForUnit, setCreatingDeptForUnit] = useState(null);

  // Close settings popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch projects on mount
  useEffect(() => {
    dispatch(fetchProjects());
  }, [dispatch]);

  // Fetch departments when activeProject changes
  useEffect(() => {
    if (activeProject?._id || activeProject?.id) {
      dispatch(fetchDepartments(activeProject._id || activeProject.id));
      dispatch(fetchUnits(activeProject._id || activeProject.id));
    } else {
      dispatch(clearDepartments());
      dispatch(clearUnits());
    }
  }, [dispatch, activeProject]);

  // Get role from user or props
  const currentRole = user?.role?.toLowerCase() || role;
  const menuItems = menuConfig[currentRole] || menuConfig.admin;
  const isAdmin = currentRole === "admin" || currentRole === "superadmin";
  const projectSelected = !!activeProject;

  const handleToggle = () => {
    dispatch(toggleSidebar());
  };

  const handleLogout = useCallback(() => {
    dispatch(logout());
  }, [dispatch]);

  const closeMobileMenu = useCallback(() => {
    dispatch(setMobileMenuOpen(false));
  }, [dispatch]);

  const selectProject = useCallback((project) => {
    dispatch(setActiveProject(project));
    setProjectsOpen(false);
    setSettingsOpen(false);
  }, [dispatch]);

  const handleEditProject = useCallback((e, project) => {
    e.stopPropagation();
    setEditingProject(project);
    setShowProjectModal(true);
  }, []);

  const handleDeleteProject = useCallback((e, id) => {
    e.stopPropagation();
    setDeletingProjectId(id);
    setShowDeleteModal(true);
  }, []);

  const confirmDeleteProject = async () => {
    if (!deletingProjectId) return;
    setDeleteLoading(true);
    try {
      await dispatch(deleteProjectAsync(deletingProjectId)).unwrap();
    } catch (err) {
      console.error("Failed to delete project:", err);
    } finally {
      setDeleteLoading(false);
      setDeletingProjectId(null);
    }
  };

  const handleCreateProject = () => {
    setEditingProject(null);
    setShowProjectModal(true);
  };

  const closeProjectModal = useCallback(() => {
    setShowProjectModal(false);
    setEditingProject(null);
  }, []);

  // Department handlers
  const handleCreateDepartment = useCallback(() => {
    setEditingDepartment(null);
    setShowDepartmentModal(true);
  }, []);

  const handleEditDepartment = useCallback((e, dept) => {
    e.stopPropagation();
    setEditingDepartment(dept);
    setShowDepartmentModal(true);
  }, []);

  const handleDeleteDepartment = useCallback((e, id) => {
    e.stopPropagation();
    setDeletingDeptId(id);
    setShowDeleteDeptModal(true);
  }, []);

  const confirmDeleteDepartment = async () => {
    if (!deletingDeptId) return;
    setDeleteDeptLoading(true);
    try {
      await dispatch(deleteDepartmentAsync(deletingDeptId)).unwrap();
    } catch (err) {
      console.error("Failed to delete department:", err);
    } finally {
      setDeleteDeptLoading(false);
      setShowDeleteDeptModal(false);
      setDeletingDeptId(null);
    }
  };

  const closeDepartmentModal = () => {
    setShowDepartmentModal(false);
    setEditingDepartment(null);
  };

  const handleDepartmentSubmit = async (formData) => {
    if (!activeProject) return;
    setDeptLoading(true);
    try {
      const projectId = activeProject._id || activeProject.id;
      // Add unitId if creating department in a specific unit
      const departmentData = creatingDeptForUnit
        ? { ...formData, unitId: creatingDeptForUnit._id || creatingDeptForUnit.id }
        : formData;
        
      if (editingDepartment) {
        await dispatch(updateDepartmentAsync({
          departmentId: editingDepartment._id || editingDepartment.id,
          departmentData,
        })).unwrap();
      } else {
        await dispatch(createDepartmentAsync({ projectId, departmentData })).unwrap();
      }
      closeDepartmentModal();
      setCreatingDeptForUnit(null);
    } catch (err) {
      console.error("Failed to save department:", err);
    } finally {
      setDeptLoading(false);
    }
  };

  // Unit handlers
  const handleCreateUnit = useCallback(() => {
    setEditingUnit(null);
    setShowUnitModal(true);
  }, []);

  const handleEditUnit = useCallback((e, unit) => {
    e.stopPropagation();
    setEditingUnit(unit);
    setShowUnitModal(true);
  }, []);

  const handleDeleteUnit = useCallback((e, id) => {
    e.stopPropagation();
    setDeletingUnitId(id);
    setShowDeleteUnitModal(true);
  }, []);

  const confirmDeleteUnit = async () => {
    if (!deletingUnitId) return;
    setDeleteUnitLoading(true);
    try {
      await dispatch(deleteUnitAsync(deletingUnitId)).unwrap();
    } catch (err) {
      console.error("Failed to delete unit:", err);
    } finally {
      setDeleteUnitLoading(false);
      setShowDeleteUnitModal(false);
      setDeletingUnitId(null);
    }
  };

  const closeUnitModal = () => {
    setShowUnitModal(false);
    setEditingUnit(null);
  };

  const handleUnitSubmit = async (formData) => {
    if (!activeProject) return;
    setUnitLoading(true);
    try {
      const projectId = activeProject._id || activeProject.id;
      if (editingUnit) {
        await dispatch(updateUnitAsync({
          unitId: editingUnit._id || editingUnit.id,
          unitData: formData,
        })).unwrap();
      } else {
        await dispatch(createUnitAsync({ projectId, unitData: formData })).unwrap();
      }
      closeUnitModal();
    } catch (err) {
      console.error("Failed to save unit:", err);
    } finally {
      setUnitLoading(false);
    }
  };

  const toggleUnitExpand = useCallback((unitId) => {
    setExpandedUnits((prev) => ({
      ...prev,
      [unitId]: !prev[unitId],
    }));
  }, []);

  const handleCreateDeptInUnit = useCallback((unit) => {
    setCreatingDeptForUnit(unit);
    setEditingDepartment(null);
    setShowDepartmentModal(true);
  }, []);

  // Get departments for a specific unit - memoized
  const getDepartmentsForUnit = useCallback((unitId) => {
    return departments.filter((dept) => 
      (dept.unitId?._id || dept.unitId) === unitId
    );
  }, [departments]);

  // Get departments without a unit (project-level) - memoized
  const projectLevelDepartments = useMemo(() => {
    return departments.filter((dept) => !dept.unitId);
  }, [departments]);

  // Settings Popup Component - memoized to prevent re-renders
  const SettingsPopup = useMemo(() => (
    <AnimatePresence>
      {settingsOpen && (
        <motion.div
          ref={settingsRef}
          initial={{ opacity: 0, y: -10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.15 }}
          className="absolute top-14 left-2 right-2 bg-slate-800 border border-slate-600 rounded-xl shadow-2xl z-50 overflow-hidden"
        >
          {/* Popup Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 bg-slate-900">
            <span className="text-white font-semibold">Settings</span>
            <button
              onClick={() => setSettingsOpen(false)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <FaTimes />
            </button>
          </div>

          <div className="p-2 max-h-80 overflow-y-auto">
            {/* Projects Section */}
            <div className="mb-2">
              <button
                onClick={() => setProjectsOpen(!projectsOpen)}
                className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg hover:bg-slate-700 transition-colors text-left"
              >
                <span className="flex items-center gap-2 text-white">
                  <FaFolderOpen className="text-indigo-400" />
                  <span>Projects</span>
                </span>
                <FaChevronDown
                  className={`text-gray-400 transition-transform ${projectsOpen ? "rotate-180" : ""}`}
                />
              </button>

              <AnimatePresence>
                {projectsOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-1 bg-slate-900 rounded-lg overflow-hidden ml-2"
                  >
                    {projects.map((project) => (
                      <div
                        key={project._id || project.id}
                        onClick={() => selectProject(project)}
                        className={`flex items-center justify-between px-4 py-2 hover:bg-slate-700 cursor-pointer ${
                          (activeProject?._id || activeProject?.id) === (project._id || project.id)
                            ? "text-indigo-400 font-semibold bg-slate-800"
                            : "text-gray-300"
                        }`}
                      >
                        <span className="truncate text-sm">{project.name}</span>
                        {isAdmin && (
                          <div className="flex items-center gap-2">
                            <FaEdit
                              className="text-gray-400 hover:text-white cursor-pointer text-xs"
                              onClick={(e) => handleEditProject(e, project)}
                            />
                            <FaTrash
                              className="text-red-400 hover:text-red-300 cursor-pointer text-xs"
                              onClick={(e) => handleDeleteProject(e, project._id || project.id)}
                            />
                          </div>
                        )}
                      </div>
                    ))}

                    {isAdmin && (
                      <button
                        onClick={handleCreateProject}
                        className="flex items-center gap-2 w-full px-4 py-2 text-indigo-400 border-t border-slate-700 hover:bg-slate-700 text-sm"
                      >
                        <FaPlus />
                        <span>Create Project</span>
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Units Section */}
            <div className="mb-2">
              <button
                onClick={() => setUnitsOpen(!unitsOpen)}
                disabled={!projectSelected}
                className={`flex items-center justify-between w-full px-3 py-2.5 rounded-lg hover:bg-slate-700 transition-colors text-left ${
                  !projectSelected ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                <span className="flex items-center gap-2 text-white">
                  <FaBuilding className="text-indigo-400" />
                  <span>Units</span>
                </span>
                <FaChevronDown
                  className={`text-gray-400 transition-transform ${unitsOpen ? "rotate-180" : ""}`}
                />
              </button>

              <AnimatePresence>
                {unitsOpen && projectSelected && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-1 bg-slate-900 rounded-lg overflow-hidden ml-2"
                  >
                    {units.map((unit) => {
                      const unitId = unit._id || unit.id;
                      const unitDepartments = getDepartmentsForUnit(unitId);
                      const isExpanded = expandedUnits[unitId];
                      
                      return (
                        <div key={unitId}>
                          {/* Unit row */}
                          <div
                            className={`flex items-center justify-between px-4 py-2 hover:bg-slate-700 cursor-pointer transition-colors ${
                              (activeUnit?._id || activeUnit?.id) === unitId
                                ? "bg-indigo-600/30 text-white border-l-2 border-indigo-500"
                                : "text-gray-300"
                            }`}
                          >
                            <div 
                              className="flex items-center gap-2 flex-1"
                              onClick={() => toggleUnitExpand(unitId)}
                            >
                              <FaChevronRight
                                className={`text-xs text-gray-400 transition-transform ${
                                  isExpanded ? "rotate-90" : ""
                                }`}
                              />
                              <span className="truncate text-sm">{unit.name}</span>
                              <span className="text-xs text-gray-500">({unit.code})</span>
                            </div>
                            {isAdmin && (
                              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                <FaPlus
                                  className="text-indigo-400 hover:text-indigo-300 cursor-pointer text-xs"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCreateDeptInUnit(unit);
                                  }}
                                  title="Add Department"
                                />
                                <FaEdit
                                  className="text-gray-400 hover:text-white cursor-pointer text-xs"
                                  onClick={(e) => handleEditUnit(e, unit)}
                                />
                                <FaTrash
                                  className="text-red-400 hover:text-red-300 cursor-pointer text-xs"
                                  onClick={(e) => handleDeleteUnit(e, unitId)}
                                />
                              </div>
                            )}
                          </div>
                          
                          {/* Nested departments */}
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="ml-4 bg-slate-800 border-l border-slate-600"
                              >
                                {unitDepartments.length > 0 ? (
                                  unitDepartments.map((dept) => (
                                    <div
                                      key={dept._id || dept.id}
                                      onClick={() => dispatch(setActiveDepartment(dept))}
                                      className={`flex items-center justify-between px-4 py-1.5 hover:bg-slate-700 cursor-pointer transition-colors ${
                                        (activeDepartment?._id || activeDepartment?.id) === (dept._id || dept.id)
                                          ? "bg-indigo-600/20 text-white"
                                          : "text-gray-400"
                                      }`}
                                    >
                                      <span className="truncate text-xs">{dept.name}</span>
                                      {isAdmin && (
                                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                          <FaEdit
                                            className="text-gray-400 hover:text-white cursor-pointer text-xs"
                                            onClick={(e) => handleEditDepartment(e, dept)}
                                          />
                                          <FaTrash
                                            className="text-red-400 hover:text-red-300 cursor-pointer text-xs"
                                            onClick={(e) => handleDeleteDepartment(e, dept._id || dept.id)}
                                          />
                                        </div>
                                      )}
                                    </div>
                                  ))
                                ) : (
                                  <div className="px-4 py-2 text-xs text-gray-500 italic">
                                    No departments
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}

                    {isAdmin && (
                      <button
                        onClick={handleCreateUnit}
                        className="flex items-center gap-2 w-full px-4 py-2 text-indigo-400 border-t border-slate-700 hover:bg-slate-700 text-sm"
                      >
                        <FaPlus />
                        <span>Create Unit</span>
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Departments Section (Project-level departments without unit) */}
            {/* <div>
              <button
                onClick={() => setDepartmentsOpen(!departmentsOpen)}
                disabled={!projectSelected}
                className={`flex items-center justify-between w-full px-3 py-2.5 rounded-lg hover:bg-slate-700 transition-colors text-left ${
                  !projectSelected ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                <span className="flex items-center gap-2 text-white">
                  <FaSitemap className="text-indigo-400" />
                  <span>Departments</span>
                </span>
                <FaChevronDown
                  className={`text-gray-400 transition-transform ${departmentsOpen ? "rotate-180" : ""}`}
                />
              </button>

              <AnimatePresence>
                {departmentsOpen && projectSelected && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-1 bg-slate-900 rounded-lg overflow-hidden ml-2"
                  >
                    {projectLevelDepartments.map((dept) => (
                      <div
                        key={dept._id || dept.id}
                        onClick={() => dispatch(setActiveDepartment(dept))}
                        className={`flex items-center justify-between px-4 py-2 hover:bg-slate-700 cursor-pointer transition-colors ${
                          (activeDepartment?._id || activeDepartment?.id) === (dept._id || dept.id)
                            ? "bg-indigo-600/30 text-white border-l-2 border-indigo-500"
                            : "text-gray-300"
                        }`}
                      >
                        <span className="truncate text-sm">{dept.name}</span>
                        {isAdmin && (
                          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                            <FaEdit
                              className="text-gray-400 hover:text-white cursor-pointer text-xs"
                              onClick={(e) => handleEditDepartment(e, dept)}
                            />
                            <FaTrash
                              className="text-red-400 hover:text-red-300 cursor-pointer text-xs"
                              onClick={(e) => handleDeleteDepartment(e, dept._id || dept.id)}
                            />
                          </div>
                        )}
                      </div>
                    ))}

                    {isAdmin && (
                      <button
                        onClick={handleCreateDepartment}
                        className="flex items-center gap-2 w-full px-4 py-2 text-indigo-400 border-t border-slate-700 hover:bg-slate-700 text-sm"
                      >
                        <FaPlus />
                        <span>Create Department</span>
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div> */}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  ), [
    settingsOpen,
    settingsRef,
    projectsOpen,
    unitsOpen,
    departmentsOpen,
    projects,
    activeProject,
    units,
    activeUnit,
    expandedUnits,
    projectLevelDepartments,
    activeDepartment,
    isAdmin,
    projectSelected,
    selectProject,
    handleEditProject,
    handleDeleteProject,
    handleCreateProject,
    handleCreateUnit,
    handleEditUnit,
    handleDeleteUnit,
    toggleUnitExpand,
    handleCreateDeptInUnit,
    getDepartmentsForUnit,
    handleEditDepartment,
    handleDeleteDepartment,
    handleCreateDepartment,
    dispatch
  ]);

  const sidebarContent = (
    <div
      className={`bg-linear-to-b from-gray-900 to-gray-800 text-gray-300 transition-all duration-300 flex flex-col h-screen shadow-2xl relative ${
        sidebarOpen ? "w-72" : "w-20"
      }`}
    >
      {/* Header with Settings Icon */}
      <div className="flex flex-col border-b border-gray-700">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Settings Icon */}
            <button
              onClick={() => setSettingsOpen(!settingsOpen)}
              className={`p-2 rounded-lg transition-colors shrink-0 ${
                settingsOpen ? "bg-indigo-600 text-white" : "text-gray-400 hover:text-white hover:bg-slate-700"
              }`}
              title="Settings - Projects & Departments"
            >
              <FaCog className="text-lg" />
            </button>

            {/* Active Project Name */}
            <AnimatePresence>
              {sidebarOpen && (
                <motion.h1
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="text-lg font-semibold text-white truncate"
                >
                  {activeProject?.name || "Select Project"}
                </motion.h1>
              )}
            </AnimatePresence>
          </div>

          {/* Collapse Toggle */}
          <button
            onClick={handleToggle}
            className="text-gray-400 hover:text-white px-2 transition-colors"
          >
            {sidebarOpen ? "<" : ">"}
          </button>
        </div>

        {/* Mobile: Show active department */}
        {sidebarOpen && activeDepartment && (
          <div className="px-4 pb-3 lg:hidden">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <FaSitemap className="text-purple-400" />
              <span className="truncate">{activeDepartment.name}</span>
            </div>
          </div>
        )}
      </div>

      {/* Settings Popup */}
      {sidebarOpen && SettingsPopup}

      {/* Scrollable Menu Content */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {/* Menu Items */}
        {menuItems.map((menu, i) => {
          const isActive = pathname === menu.path;
          const Icon = menu.icon;
          const enabled = menu.title === "Dashboard" || menu.title === "My Attendance" || projectSelected;

          return (
            <Link
              key={menu.path}
              href={enabled ? menu.path : "#"}
              onClick={(e) => {
                if (!enabled) {
                  e.preventDefault();
                  // Open settings popup to prompt user to select a project
                  setSettingsOpen(true);
                  setProjectsOpen(true);
                  return;
                }
                closeMobileMenu();
              }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[15px] font-medium whitespace-nowrap truncate transition-all duration-200 ${
                isActive
                  ? "bg-white text-gray-900 shadow-md"
                  : enabled
                  ? "hover:bg-gray-700/60 hover:text-white"
                  : "opacity-40 cursor-not-allowed"
              }`}
            >
              <span className="text-lg">
                <Icon />
              </span>
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    className="truncate"
                  >
                    {menu.title}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">{sidebarContent}</div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={closeMobileMenu}
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", damping: 25 }}
              className="fixed top-0 left-0 z-50 lg:hidden"
            >
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Project Form Modal */}
      <ProjectFormModal
        isOpen={showProjectModal}
        onClose={closeProjectModal}
        project={editingProject}
        mode={editingProject ? "edit" : "create"}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setDeletingProjectId(null);
        }}
        onConfirm={confirmDeleteProject}
        title="Delete Project"
        message="Are you sure you want to delete this project? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
        loading={deleteLoading}
      />

      {/* Department Form Modal */}
      <DepartmentFormModal
        isOpen={showDepartmentModal}
        onClose={closeDepartmentModal}
        department={editingDepartment}
        onSubmit={handleDepartmentSubmit}
        isLoading={deptLoading}
      />

      {/* Delete Department Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteDeptModal}
        onClose={() => {
          setShowDeleteDeptModal(false);
          setDeletingDeptId(null);
        }}
        onConfirm={confirmDeleteDepartment}
        title="Delete Department"
        message="Are you sure you want to delete this department? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
        loading={deleteDeptLoading}
      />

      {/* Unit Form Modal */}
      <UnitFormModal
        isOpen={showUnitModal}
        onClose={closeUnitModal}
        unit={editingUnit}
        onSubmit={handleUnitSubmit}
        isLoading={unitLoading}
      />

      {/* Delete Unit Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteUnitModal}
        onClose={() => {
          setShowDeleteUnitModal(false);
          setDeletingUnitId(null);
        }}
        onConfirm={confirmDeleteUnit}
        title="Delete Unit"
        message="Are you sure you want to delete this unit? This will also affect all departments within it. This action cannot be undone."
        confirmText="Delete"
        variant="danger"
        loading={deleteUnitLoading}
      />
    </>
  );
}
