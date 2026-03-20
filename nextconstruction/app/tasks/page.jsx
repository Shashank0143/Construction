"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaTasks,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaBan,
  FaTimes,
  FaFlag,
} from "react-icons/fa";
import { toast } from "react-toastify";
import MainLayout from "@/components/layout/MainLayout";
import NoProjectSelected from "@/components/common/NoProjectSelected";
import {
  addTask,
  updateTask,
  deleteTask,
  setFilters,
  updateTaskStatus,
} from "@/store/slices/tasksSlice";

const statusConfig = {
  Todo: { icon: FaClock, color: "text-gray-600", bg: "bg-gray-100" },
  "In Progress": { icon: FaClock, color: "text-blue-600", bg: "bg-blue-100" },
  Done: { icon: FaCheckCircle, color: "text-green-600", bg: "bg-green-100" },
  Blocked: { icon: FaBan, color: "text-red-600", bg: "bg-red-100" },
};

const priorityConfig = {
  Low: { color: "text-gray-600", bg: "bg-gray-100" },
  Medium: { color: "text-yellow-600", bg: "bg-yellow-100" },
  High: { color: "text-orange-600", bg: "bg-orange-100" },
  Critical: { color: "text-red-600", bg: "bg-red-100" },
};

export default function TasksPage() {
  const dispatch = useDispatch();
  const { tasks, filters } = useSelector((state) => state.tasks);
  const { projects, activeProject } = useSelector((state) => state.projects);
  const { members } = useSelector((state) => state.team);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    project: "",
    projectId: "",
    assignee: "",
    assigneeId: "",
    status: "Todo",
    priority: "Medium",
    dueDate: "",
  });

  if (!activeProject) {
    return (
      <MainLayout>
        <NoProjectSelected />
      </MainLayout>
    );
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      filters.status === "all" || task.status === filters.status;
    const matchesPriority =
      filters.priority === "all" || task.priority === filters.priority;
    const matchesSearch =
      !filters.search ||
      task.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      task.project.toLowerCase().includes(filters.search.toLowerCase());
    return matchesStatus && matchesPriority && matchesSearch;
  });

  const taskStats = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === "Todo").length,
    inProgress: tasks.filter((t) => t.status === "In Progress").length,
    done: tasks.filter((t) => t.status === "Done").length,
    blocked: tasks.filter((t) => t.status === "Blocked").length,
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "projectId") {
      const project = projects.find((p) => p.id === parseInt(value));
      if (project) {
        setFormData((prev) => ({ ...prev, project: project.name, projectId: value }));
      }
    }
    if (name === "assigneeId") {
      const member = members.find((m) => m.id === parseInt(value));
      if (member) {
        setFormData((prev) => ({ ...prev, assignee: member.name, assigneeId: value }));
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingTask) {
      dispatch(updateTask({ ...editingTask, ...formData }));
      toast.success("Task updated successfully!");
    } else {
      dispatch(addTask(formData));
      toast.success("Task created successfully!");
    }
    closeModal();
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      project: task.project,
      projectId: task.projectId?.toString() || "",
      assignee: task.assignee,
      assigneeId: task.assigneeId?.toString() || "",
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
    });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (confirm("Are you sure you want to delete this task?")) {
      dispatch(deleteTask(id));
      toast.success("Task deleted successfully!");
    }
  };

  const handleStatusChange = (id, newStatus) => {
    dispatch(updateTaskStatus({ id, status: newStatus }));
    toast.success(`Task marked as ${newStatus}`);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTask(null);
    setFormData({
      title: "",
      description: "",
      project: "",
      projectId: "",
      assignee: "",
      assigneeId: "",
      status: "Todo",
      priority: "Medium",
      dueDate: "",
    });
  };

  return (
    <MainLayout>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900">Tasks</h1>
            <p className="text-gray-600 mt-2">
              Manage and track all project tasks
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors duration-200 shadow-lg hover:shadow-xl"
          >
            <FaPlus /> Add Task
          </button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm"
        >
          <p className="text-sm text-gray-500">Total</p>
          <p className="text-2xl font-bold text-gray-900">{taskStats.total}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm"
        >
          <p className="text-sm text-gray-500">Todo</p>
          <p className="text-2xl font-bold text-gray-600">{taskStats.todo}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm"
        >
          <p className="text-sm text-gray-500">In Progress</p>
          <p className="text-2xl font-bold text-blue-600">{taskStats.inProgress}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm"
        >
          <p className="text-sm text-gray-500">Done</p>
          <p className="text-2xl font-bold text-green-600">{taskStats.done}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm"
        >
          <p className="text-sm text-gray-500">Blocked</p>
          <p className="text-2xl font-bold text-red-600">{taskStats.blocked}</p>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex items-center bg-white border border-gray-200 px-4 py-2 rounded-lg shadow-sm flex-1 max-w-md">
          <FaSearch className="text-gray-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
            className="bg-transparent ml-3 outline-none w-full text-gray-700"
            placeholder="Search tasks..."
          />
        </div>
        <div className="flex border-b bg-white rounded-xl shadow overflow-x-auto">
          {["all", "Todo", "In Progress", "Done", "Blocked"].map((status) => (
            <button
              key={status}
              onClick={() => dispatch(setFilters({ status }))}
              className={`px-4 py-3 font-semibold transition whitespace-nowrap ${
                filters.status === status
                  ? "bg-white text-indigo-700 border-b-4 border-indigo-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {status === "all" ? "All" : status}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks List */}
      <div className="grid gap-4">
        <AnimatePresence>
          {filteredTasks.map((task, index) => {
            const statusConf = statusConfig[task.status] || statusConfig.Todo;
            const priorityConf = priorityConfig[task.priority] || priorityConfig.Medium;
            const StatusIcon = statusConf.icon;

            return (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-xl shadow border border-gray-200 p-5 hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-800">
                        {task.title}
                      </h3>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${priorityConf.bg} ${priorityConf.color}`}
                      >
                        <FaFlag className="inline mr-1" />
                        {task.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mb-3">{task.description}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      <span className="text-gray-600">
                        <strong>Project:</strong> {task.project}
                      </span>
                      <span className="text-gray-600">
                        <strong>Assignee:</strong> {task.assignee}
                      </span>
                      <span className="text-gray-600">
                        <strong>Due:</strong> {task.dueDate}
                      </span>
                    </div>
                    {/* Progress Bar */}
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-500">Progress</span>
                        <span className="font-medium">{task.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div
                          className="bg-indigo-600 h-2 rounded-full transition-all"
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Status Badge */}
                    <span
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg ${statusConf.bg} ${statusConf.color} font-medium`}
                    >
                      <StatusIcon />
                      {task.status}
                    </span>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      {task.status !== "Done" && (
                        <button
                          onClick={() => handleStatusChange(task.id, "Done")}
                          className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                          title="Mark as Done"
                        >
                          <FaCheckCircle />
                        </button>
                      )}
                      <button
                        onClick={() => handleEdit(task)}
                        className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(task.id)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredTasks.length === 0 && (
          <div className="flex items-center justify-center h-[40vh]">
            <div className="bg-white p-6 rounded-2xl shadow text-center">
              <FaTasks className="text-4xl text-indigo-600 mx-auto mb-3" />
              <h2 className="text-xl font-bold text-gray-800">No Tasks Found</h2>
              <p className="text-gray-500 mt-2">
                {filters.status !== "all" || filters.search
                  ? "Try adjusting your filters"
                  : "Create your first task to get started"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={closeModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-lg rounded-xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b">
                <h3 className="text-xl font-bold text-gray-800">
                  {editingTask ? "Edit Task" : "Add New Task"}
                </h3>
                <button
                  onClick={closeModal}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <FaTimes className="text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Task Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="Enter task title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="Enter task description"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Project
                    </label>
                    <select
                      name="projectId"
                      value={formData.projectId}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="">Select Project</option>
                      {projects.map((proj) => (
                        <option key={proj.id} value={proj.id}>
                          {proj.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Assignee
                    </label>
                    <select
                      name="assigneeId"
                      value={formData.assigneeId}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="">Select Assignee</option>
                      {members.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="Todo">Todo</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                      <option value="Blocked">Blocked</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Priority
                    </label>
                    <select
                      name="priority"
                      value={formData.priority}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Due Date
                    </label>
                    <input
                      type="date"
                      name="dueDate"
                      value={formData.dueDate}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 px-4 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    {editingTask ? "Update Task" : "Create Task"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MainLayout>
  );
}
