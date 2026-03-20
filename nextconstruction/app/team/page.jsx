"use client";

import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaUsers,
  FaCheckCircle,
  FaBan,
  FaLock,
  FaBuilding,
  FaChartLine,
  FaWrench,
  FaUserCog,
  FaTh,
} from "react-icons/fa";
import { toast } from "react-toastify";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import { UserFormModal, ConfirmModal } from "@/components/common";
import {
  fetchUsers,
  createUserAsync,
  updateUserAsync,
  deleteUserAsync,
  selectMember,
  setFilters,
  assignTask,
  clearMembers,
} from "@/store/slices/teamSlice";
import { UserDetailsModal } from "../../components/user/UserDetailsModal";

const statusConfig = {
  Active: {
    icon: FaCheckCircle,
    color: "text-green-500",
    bg: "bg-green-500",
    label: "Active",
    badgeBg: "bg-green-50",
    badgeText: "text-green-600",
  },
  Inactive: {
    icon: FaBan,
    color: "text-orange-500",
    bg: "bg-orange-500",
    label: "Inactive",
    badgeBg: "bg-orange-50",
    badgeText: "text-orange-600",
  },
  Suspended: {
    icon: FaLock,
    color: "text-red-500",
    bg: "bg-red-500",
    label: "Suspended",
    badgeBg: "bg-red-50",
    badgeText: "text-red-600",
  },
};

const roleColors = {
  SUPERVISOR: "bg-purple-500",
  MANAGER: "bg-purple-500",
  WORKER: "bg-purple-500",
  ADMIN: "bg-indigo-500",
  ENGINEER: "bg-blue-500",
  HR: "bg-pink-500",
};

const userTypeColors = {
  COMPANY: "bg-blue-500",
  SUB_CONTRACTOR: "bg-teal-500",
  VENDOR: "bg-amber-500",
  CLIENT: "bg-green-500",
};

function TeamPage() {
  const dispatch = useDispatch();
  const { members, selectedMember, filters, tasks, loading } = useSelector(
    (state) => state.team
  );
  const { activeProject } = useSelector((state) => state.projects);
  
  // Modal states
  const [showUserModal, setShowUserModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userLoading, setUserLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  
  const [taskForm, setTaskForm] = useState({
    taskId: "",
    dueDate: "",
    notes: "",
  });

  // Fetch users when activeProject changes
  useEffect(() => {
    if (activeProject?._id || activeProject?.id) {
      dispatch(fetchUsers({ projectId: activeProject._id || activeProject.id }));
    } else {
      dispatch(clearMembers());
    }
  }, [dispatch, activeProject]);

  useEffect(() => {
    if (members.length > 0 && !selectedMember) {
      dispatch(selectMember(members[0]));
    }
  }, [members, selectedMember, dispatch]);

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  const filteredMembers = members.filter((member) => {
    const fullName = `${member.firstName || ""} ${member.lastName || ""}`.toLowerCase();
    const matchesSearch =
      !filters.search ||
      fullName.includes(filters.search.toLowerCase()) ||
      member.role?.toLowerCase().includes(filters.search.toLowerCase()) ||
      member.email?.toLowerCase().includes(filters.search.toLowerCase());
    return matchesSearch;
  });

  const handleSelectMember = (member) => {
    dispatch(selectMember(member));
  };

  // User CRUD handlers
  const handleAddUser = () => {
    setEditingUser(null);
    setShowUserModal(true);
  };

  const handleEditUser = () => {
    if (selectedMember) {
      setEditingUser(selectedMember);
      setShowUserModal(true);
    }
  };

  const handleDeleteUser = () => {
    if (selectedMember) {
      setShowDeleteModal(true);
    }
  };

  const confirmDeleteUser = async () => {
    if (!selectedMember) return;
    setDeleteLoading(true);
    try {
      await dispatch(deleteUserAsync(selectedMember._id || selectedMember.id)).unwrap();
      toast.success("User deleted successfully!");
      setShowDeleteModal(false);
    } catch (err) {
      toast.error(err || "Failed to delete user");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleUserSubmit = async (formData) => {
    const projectId = activeProject._id || activeProject.id;
    setUserLoading(true);
    try {
      if (editingUser) {
        await dispatch(updateUserAsync({
          userId: editingUser._id || editingUser.id,
          userData: formData,
        })).unwrap();
        toast.success("User updated successfully!");
      } else {
        await dispatch(createUserAsync({ projectId, userData: formData })).unwrap();
        toast.success("User created successfully!");
      }
      setShowUserModal(false);
      setEditingUser(null);
    } catch (err) {
      toast.error(err || "Failed to save user");
    } finally {
      setUserLoading(false);
    }
  };

  const handleAssignTask = (e) => {
    e.preventDefault();
    if (selectedMember && taskForm.taskId) {
      dispatch(
        assignTask({
          memberId: selectedMember._id || selectedMember.id,
          taskId: taskForm.taskId,
          dueDate: taskForm.dueDate,
          notes: taskForm.notes,
        })
      );
      toast.success("Task assigned successfully!");
      setTaskForm({ taskId: "", dueDate: "", notes: "" });
    }
  };

  // Helper to get display name
  const getDisplayName = (member) => {
    if (member.firstName || member.lastName) {
      return `${member.firstName || ""} ${member.lastName || ""}`.trim();
    }
    return member.name || "Unknown";
  };

  const StatusIcon = selectedMember
    ? statusConfig[selectedMember.status]?.icon || FaCheckCircle
    : FaCheckCircle;

  return (
    <MainLayout>
      {/* Header */}
      <div className="bg-slate-800 rounded-xl px-6 py-4 mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FaWrench className="text-purple-400 text-xl" />
          <h1 className="text-xl font-bold text-white">User Management</h1>
          {loading && (
            <svg className="animate-spin h-5 w-5 text-purple-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
            </svg>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleAddUser}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
          >
            <FaPlus /> Add User
          </button>
          <button
            onClick={handleEditUser}
            disabled={!selectedMember}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaEdit /> Edit
          </button>
          <button
            onClick={handleDeleteUser}
            disabled={!selectedMember}
            className="flex items-center gap-2 px-4 py-2 bg-transparent border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaTrash /> Delete
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex gap-6">
        {/* Left Panel - Team Roster */}
        <div className="w-100 shrink-0">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Roster Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <FaUsers className="text-purple-600" />
                <span className="font-semibold text-gray-800">Team Roster</span>
              </div>
              <span className="text-sm text-gray-500">
                {filteredMembers.length}/{members.length}
              </span>
            </div>

            {/* Search */}
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center bg-gray-50 border border-gray-200 px-3 py-2 rounded-lg">
                <FaSearch className="text-gray-400" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) =>
                    dispatch(setFilters({ search: e.target.value }))
                  }
                  className="bg-transparent ml-2 outline-none w-full text-gray-700 text-sm"
                  placeholder="Search user..."
                />
              </div>
            </div>

            {/* User List */}
            <div className="max-h-125 overflow-y-auto">
  {filteredMembers.map((member) => {
    const config = statusConfig[member.status] || statusConfig.Active;
    const memberId = member._id || member.id;
    const selectedId = selectedMember?._id || selectedMember?.id;
    const isSelected = selectedId === memberId;
    const StatusIconComp = config.icon;

    return (
      <div
        key={memberId}
        onClick={() => handleSelectMember(member)}
        className={`px-4 py-3 border-l-4 cursor-pointer transition-all ${
          isSelected
            ? "border-l-purple-500 bg-purple-50"
            : "border-l-transparent hover:bg-gray-50"
        }`}
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-gray-800">
              {getDisplayName(member)}
            </h3>
            <p className="text-sm font-medium text-purple-600">
              {member.role}
            </p>

            <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
              <FaBuilding />
              <span>{member.companyType || "Company"}</span>
            </div>

            <div className="flex items-center gap-1 mt-0.5 text-xs text-gray-400">
              <FaUsers />
              <span>{member.departmentId?.name || "—"}</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-6">
            {/* Status */}
            <div className="flex items-center gap-1">
              <StatusIconComp className={config.color} />
              <span
                className={`text-xs px-2 py-0.5 rounded ${config.badgeBg} ${config.badgeText}`}
              >
                {config.label}
              </span>
            </div>

            {/* 🔥 View Details Button */}
            <button
             onClick={() => setShowDetailsModal(true)}
            disabled={!selectedMember}
              className="text-xs px-3 py-1 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition"
            >
              View Details
            </button>
          </div>
        </div>
      </div>
    );
  })}

  {filteredMembers.length === 0 && (
    <div className="px-4 py-8 text-center text-gray-500">
      {loading ? "Loading users..." : "No users found"}
    </div>
  )}
</div>
          </div>
        </div>

        {/* Right Panel - User Details */}
        <div className="flex-1 space-y-6 max-h-150 overflow-y-auto pr-2">
          {selectedMember ? (
            <>
              {/* User Overview */}
              <div className="bg-white rounded-xl shadow-sm border-2 border-purple-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <FaChartLine className="text-purple-600 text-lg" />
                  <h2 className="text-xl font-bold text-gray-800">
                    User Overview
                  </h2>
                </div>
                <p className="text-gray-600 mb-6">
                  Account details for{" "}
                  <span className="font-semibold">{getDisplayName(selectedMember)}</span>
                </p>

                <div className="grid grid-cols-2 gap-4">
                  {/* Status */}
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Status
                    </label>
                    <div
                      className={`mt-2 flex items-center gap-2 px-4 py-3 rounded-lg text-white font-semibold ${
                        statusConfig[selectedMember.status]?.bg || "bg-green-500"
                      }`}
                    >
                      <StatusIcon />
                      <span>{selectedMember.status?.toUpperCase()}</span>
                    </div>
                  </div>

                  {/* Role */}
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Role
                    </label>
                    <div
                      className={`mt-2 flex items-center gap-2 px-4 py-3 rounded-lg text-white font-semibold ${
                        roleColors[selectedMember.role] || "bg-purple-500"
                      }`}
                    >
                      <FaUserCog />
                      <span>{selectedMember.role}</span>
                    </div>
                  </div>

                  {/* User Type */}
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      User Type
                    </label>
                    <div
                      className={`mt-2 flex items-center gap-2 px-4 py-3 rounded-lg text-white font-semibold ${
                        userTypeColors[selectedMember.companyType] || "bg-blue-500"
                      }`}
                    >
                      <FaTh />
                      <span>{(selectedMember.companyType || "COMPANY").toUpperCase()}</span>
                    </div>
                  </div>

                  {/* Department */}
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Department
                    </label>
                    <div className="mt-2 px-4 py-3 rounded-lg border border-gray-200 text-gray-500">
                      {selectedMember.departmentId?.name || "No department assigned"}
                    </div>
                  </div>
                </div>
              </div>

              {/* User Permissions */}
              <div className="bg-white rounded-xl shadow-sm border-2 border-purple-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <FaUsers className="text-purple-600 text-lg" />
                  <h2 className="text-xl font-bold text-gray-800">
                    User Permissions
                  </h2>
                </div>
                <p className="text-gray-600 mb-6">
                  Permissions assigned to{" "}
                  <span className="font-semibold">{getDisplayName(selectedMember)}</span>
                </p>

                <div className="grid grid-cols-2 gap-4">
                  {selectedMember.permissions?.map((permission) => (
                    <div
                      key={permission}
                      className="flex items-center justify-between px-4 py-3 rounded-lg border border-gray-200"
                    >
                      <div className="flex items-center gap-2">
                        <FaCheckCircle className="text-purple-600" />
                        <span className="font-semibold text-gray-700">
                          {permission}
                        </span>
                      </div>
                      <span className="px-3 py-1 bg-purple-600 text-white text-xs font-semibold rounded-full">
                        ENABLED
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Assign Task */}
              <div className="bg-white rounded-xl shadow-sm border-2 border-purple-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <FaWrench className="text-purple-600 text-lg" />
                  <h2 className="text-xl font-bold text-gray-800">
                    Assign Task
                  </h2>
                </div>
                <p className="text-gray-600 mb-6">
                  Assigning task to{" "}
                  <span className="font-semibold text-purple-600">
                    {getDisplayName(selectedMember)}
                  </span>{" "}
                  ({selectedMember.role})
                </p>

                <form onSubmit={handleAssignTask} className="space-y-4">
                  <select
                    value={taskForm.taskId}
                    onChange={(e) =>
                      setTaskForm((prev) => ({ ...prev, taskId: e.target.value }))
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="">Select Task</option>
                    {tasks?.map((task) => (
                      <option key={task.id} value={task.id}>
                        {task.name}
                      </option>
                    ))}
                  </select>

                  <input
                    type="date"
                    value={taskForm.dueDate}
                    onChange={(e) =>
                      setTaskForm((prev) => ({ ...prev, dueDate: e.target.value }))
                    }
                    placeholder="dd-mm-yyyy"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />

                  <textarea
                    value={taskForm.notes}
                    onChange={(e) =>
                      setTaskForm((prev) => ({ ...prev, notes: e.target.value }))
                    }
                    placeholder="Notes (optional)"
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  />

                  <button
                    type="submit"
                    disabled={!taskForm.taskId}
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Assign Task
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
              <FaUsers className="text-5xl text-gray-300 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-600">
                Select a User
              </h2>
              <p className="text-gray-400 mt-2">
                Choose a user from the roster to view details
              </p>
            </div>
          )}
        </div>
      </div>

      {/* User Form Modal */}
      <UserFormModal
        isOpen={showUserModal}
        onClose={() => {
          setShowUserModal(false);
          setEditingUser(null);
        }}
        user={editingUser}
        onSubmit={handleUserSubmit}
        isLoading={userLoading}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDeleteUser}
        title="Delete User"
        message={`Are you sure you want to delete ${selectedMember ? getDisplayName(selectedMember) : "this user"}? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        loading={deleteLoading}
      />

        <UserDetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        employee={selectedMember}
        />

    </MainLayout>
  );
}

export default TeamPage;
