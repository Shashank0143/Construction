"use client";

import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Modal from "./Modal";
import { FaProjectDiagram, FaSpinner } from "react-icons/fa";
import {
  createProjectAsync,
  updateProjectAsync,
  clearError,
} from "@/store/slices/projectsSlice";

const PROJECT_STATUSES = [
  "Planning",
  "On Track",
  "Delayed",
  "Critical",
  "Completed",
  "On Hold",
  "Cancelled",
];

const initialFormState = {
  name: "",
  description: "",
  clientName: "",
  location: "",
  siteAddress: "",
  startDate: "",
  endDate: "",
  budget: "",
  status: "Planning",
};

const ProjectFormModal = ({ isOpen, onClose, project = null, mode = "create" }) => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.projects);
  const [formData, setFormData] = useState(initialFormState);
  const [formErrors, setFormErrors] = useState({});

  // Populate form when editing
  useEffect(() => {
    if (project && mode === "edit") {
      setFormData({
        name: project.name || "",
        description: project.description || "",
        clientName: project.clientName || "",
        location: project.location || "",
        siteAddress: project.siteAddress || "",
        startDate: project.startDate ? project.startDate.split("T")[0] : "",
        endDate: project.endDate ? project.endDate.split("T")[0] : "",
        budget: project.budget || "",
        status: project.status || "Planning",
      });
    } else {
      setFormData(initialFormState);
    }
    setFormErrors({});
  }, [project, mode, isOpen]);

  // Clear errors on close
  useEffect(() => {
    if (!isOpen) {
      dispatch(clearError());
      setFormErrors({});
    }
  }, [isOpen, dispatch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field error on change
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = "Project name is required";
    }
    if (formData.budget && isNaN(Number(formData.budget))) {
      errors.budget = "Budget must be a valid number";
    }
    if (formData.startDate && formData.endDate) {
      if (new Date(formData.endDate) < new Date(formData.startDate)) {
        errors.endDate = "End date cannot be before start date";
      }
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const projectData = {
      ...formData,
      budget: formData.budget ? Number(formData.budget) : 0,
    };

    try {
      if (mode === "edit" && project) {
        await dispatch(
          updateProjectAsync({
            projectId: project._id || project.id,
            projectData,
          })
        ).unwrap();
      } else {
        await dispatch(createProjectAsync(projectData)).unwrap();
      }
      onClose();
    } catch (err) {
      // Error is handled by Redux
      console.error("Project operation failed:", err);
    }
  };

  const inputClasses = (fieldName) =>
    `w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors ${
      formErrors[fieldName] ? "border-red-500 bg-red-50" : "border-gray-300"
    }`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "edit" ? "Edit Project" : "Create New Project"}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Error Banner */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* Project Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Project Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter project name"
            className={inputClasses("name")}
          />
          {formErrors.name && (
            <p className="mt-1 text-sm text-red-500">{formErrors.name}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Project description..."
            rows={3}
            className={inputClasses("description")}
          />
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Client Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Client Name
            </label>
            <input
              type="text"
              name="clientName"
              value={formData.clientName}
              onChange={handleChange}
              placeholder="Client name"
              className={inputClasses("clientName")}
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className={inputClasses("status")}
            >
              {PROJECT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="City, State"
              className={inputClasses("location")}
            />
          </div>

          {/* Budget */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Budget (₹)
            </label>
            <input
              type="text"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              placeholder="Enter budget"
              className={inputClasses("budget")}
            />
            {formErrors.budget && (
              <p className="mt-1 text-sm text-red-500">{formErrors.budget}</p>
            )}
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              className={inputClasses("startDate")}
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              className={inputClasses("endDate")}
            />
            {formErrors.endDate && (
              <p className="mt-1 text-sm text-red-500">{formErrors.endDate}</p>
            )}
          </div>
        </div>

        {/* Site Address */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Site Address
          </label>
          <textarea
            name="siteAddress"
            value={formData.siteAddress}
            onChange={handleChange}
            placeholder="Full site address..."
            rows={2}
            className={inputClasses("siteAddress")}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <FaSpinner className="animate-spin" />
                <span>{mode === "edit" ? "Updating..." : "Creating..."}</span>
              </>
            ) : (
              <>
                <FaProjectDiagram />
                <span>{mode === "edit" ? "Update Project" : "Create Project"}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProjectFormModal;
