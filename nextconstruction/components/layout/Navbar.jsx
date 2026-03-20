"use client";

import { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaBars,
  FaSearch,
  FaBell,
  FaUser,
  FaCog,
  FaSignOutAlt,
  FaChevronDown,
  FaFolderOpen,
  FaSitemap,
  FaCheck,
} from "react-icons/fa";
import { toggleMobileMenu } from "@/store/slices/uiSlice";
import { logout } from "@/store/slices/authSlice";
import { setActiveProject } from "@/store/slices/projectsSlice";
import { setActiveDepartment } from "@/store/slices/departmentsSlice";
import { markNotificationRead } from "@/store/slices/dashboardSlice";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { user } = useSelector((state) => state.auth);
  const { notifications } = useSelector((state) => state.dashboard);
  const { activeProject, projects } = useSelector((state) => state.projects);
  const { departments, activeDepartment } = useSelector((state) => state.departments);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const [showDepartmentDropdown, setShowDepartmentDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const [departmentSearch, setDepartmentSearch] = useState("");
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch - user data comes from localStorage
  useEffect(() => {
    setMounted(true);
  }, []);

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const projectRef = useRef(null);
  const departmentRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Filter projects based on search
  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(projectSearch.toLowerCase())
  );

  // Filter departments based on search
  const filteredDepartments = departments.filter((d) =>
    d.name.toLowerCase().includes(departmentSearch.toLowerCase())
  );

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
      if (projectRef.current && !projectRef.current.contains(event.target)) {
        setShowProjectDropdown(false);
      }
      if (departmentRef.current && !departmentRef.current.contains(event.target)) {
        setShowDepartmentDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggleMobile = () => {
    dispatch(toggleMobileMenu());
  };

  const handleLogout = () => {
    dispatch(logout());
    setShowProfile(false);
    router.push("/login");
  };

  const handleNotificationClick = (id) => {
    dispatch(markNotificationRead(id));
  };

  const handleSelectProject = (project) => {
    dispatch(setActiveProject(project));
    setShowProjectDropdown(false);
    setProjectSearch("");
  };

  const handleSelectDepartment = (department) => {
    dispatch(setActiveDepartment(department));
    setShowDepartmentDropdown(false);
    setDepartmentSearch("");
  };

  return (
    <nav className="flex items-center bg-slate-900 px-4 py-3 text-white shadow gap-2 sm:gap-3 sticky top-0 z-30">
      {/* Mobile Menu Button */}
      <button
        onClick={handleToggleMobile}
        className="lg:hidden p-2 rounded-md hover:bg-slate-800 transition-colors shrink-0"
      >
        <FaBars className="text-xl" />
      </button>

      {/* Spacer for left alignment */}
      <div className="hidden lg:block w-4" />

      {/* Search Bar */}
      <div className="flex items-center bg-slate-800 px-3 py-2 rounded-lg flex-1 sm:flex-none sm:w-48 md:w-64 min-w-0">
        <FaSearch className="text-gray-400 shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-transparent ml-2 outline-none w-full text-sm text-white placeholder-gray-400"
          placeholder="Search..."
        />
      </div>

      {/* Project Selector Dropdown - Hidden on mobile */}
      <div className="relative hidden md:block" ref={projectRef}>
        <button
          onClick={() => setShowProjectDropdown(!showProjectDropdown)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors text-sm"
        >
          <FaFolderOpen className="text-indigo-400" />
          <span className="font-medium max-w-[150px] truncate">
            {activeProject?.name || "Select Project"}
          </span>
          <FaChevronDown className={`text-xs text-gray-400 transition-transform ${showProjectDropdown ? "rotate-180" : ""}`} />
        </button>

        <AnimatePresence>
          {showProjectDropdown && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute left-0 mt-2 w-72 bg-white rounded-xl shadow-2xl border border-gray-200 py-2 z-50"
            >
              {/* Search Projects */}
              <div className="px-3 pb-2 border-b border-gray-100">
                <div className="flex items-center bg-gray-100 px-3 py-2 rounded-lg">
                  <FaSearch className="text-gray-400 text-sm" />
                  <input
                    type="text"
                    value={projectSearch}
                    onChange={(e) => setProjectSearch(e.target.value)}
                    className="bg-transparent ml-2 outline-none w-full text-sm text-gray-700 placeholder-gray-400"
                    placeholder="Search projects..."
                    autoFocus
                  />
                </div>
              </div>
              
              {/* Project List */}
              <div className="max-h-64 overflow-y-auto">
                {filteredProjects.length > 0 ? (
                  filteredProjects.map((project) => (
                    <button
                      key={project.id}
                      onClick={() => handleSelectProject(project)}
                      className={`flex items-center justify-between w-full px-4 py-3 text-left hover:bg-indigo-50 transition-colors ${
                        activeProject?.id === project.id ? "bg-indigo-50" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${
                          project.status === "On Track" ? "bg-green-500" :
                          project.status === "Delayed" ? "bg-yellow-500" :
                          "bg-red-500"
                        }`} />
                        <div>
                          <p className="text-sm font-medium text-gray-800">{project.name}</p>
                          <p className="text-xs text-gray-500">{project.manager}</p>
                        </div>
                      </div>
                      {activeProject?.id === project.id && (
                        <FaCheck className="text-indigo-600" />
                      )}
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-6 text-center text-gray-500 text-sm">
                    No projects found
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Active Project Info (Desktop Only) */}
      {activeProject && (
        <div className="hidden lg:flex items-center gap-2 text-sm text-gray-300">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            activeProject.status === "On Track" ? "bg-green-500/20 text-green-400" :
            activeProject.status === "Delayed" ? "bg-yellow-500/20 text-yellow-400" :
            "bg-red-500/20 text-red-400"
          }`}>
            {activeProject.status}
          </span>
          <span className="text-gray-400">|</span>
          <span className="text-gray-400">Progress: {activeProject.progress}%</span>
        </div>
      )}

      {/* Department Selector Dropdown - Hidden on mobile */}
      {activeProject && (
        <div className="relative hidden lg:block" ref={departmentRef}>
          <button
            onClick={() => setShowDepartmentDropdown(!showDepartmentDropdown)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors text-sm"
          >
            <FaSitemap className="text-purple-400" />
            <span className="font-medium max-w-[150px] truncate">
              {activeDepartment?.name || "Select Dept"}
            </span>
            <FaChevronDown className={`text-xs text-gray-400 transition-transform ${showDepartmentDropdown ? "rotate-180" : ""}`} />
          </button>

          <AnimatePresence>
            {showDepartmentDropdown && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute left-0 mt-2 w-72 bg-white rounded-xl shadow-2xl border border-gray-200 py-2 z-50"
              >
                {/* Search Departments */}
                <div className="px-3 pb-2 border-b border-gray-100">
                  <div className="flex items-center bg-gray-100 px-3 py-2 rounded-lg">
                    <FaSearch className="text-gray-400 text-sm" />
                    <input
                      type="text"
                      value={departmentSearch}
                      onChange={(e) => setDepartmentSearch(e.target.value)}
                      className="bg-transparent ml-2 outline-none w-full text-sm text-gray-700 placeholder-gray-400"
                      placeholder="Search departments..."
                      autoFocus
                    />
                  </div>
                </div>
                
                {/* Department List */}
                <div className="max-h-64 overflow-y-auto">
                  {filteredDepartments.length > 0 ? (
                    filteredDepartments.map((department) => (
                      <button
                        key={department.id}
                        onClick={() => handleSelectDepartment(department)}
                        className={`flex items-center justify-between w-full px-4 py-3 text-left hover:bg-purple-50 transition-colors ${
                          activeDepartment?.id === department.id ? "bg-purple-50" : ""
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: department.color }}
                          />
                          <div>
                            <p className="text-sm font-medium text-gray-800">{department.name}</p>
                            <p className="text-xs text-gray-500">{department.manager}</p>
                          </div>
                        </div>
                        {activeDepartment?.id === department.id && (
                          <FaCheck className="text-purple-600" />
                        )}
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-6 text-center text-gray-500 text-sm">
                      No departments found
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Right Side */}
      <div className="ml-auto flex items-center gap-3">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-md hover:bg-slate-800 relative transition-colors"
          >
            <FaBell className="text-xl" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 py-2 z-50"
              >
                <div className="px-4 py-3 border-b border-gray-100">
                  <h3 className="text-lg font-bold text-gray-800">
                    Notifications
                  </h3>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        onClick={() => handleNotificationClick(notification.id)}
                        className={`px-4 py-3 hover:bg-indigo-50 cursor-pointer transition-colors ${
                          !notification.read ? "bg-blue-50" : ""
                        }`}
                      >
                        <p className="text-sm text-gray-700">
                          {notification.message}
                        </p>
                        {!notification.read && (
                          <span className="inline-block w-2 h-2 bg-indigo-600 rounded-full mt-1" />
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="px-4 py-6 text-center text-gray-500">
                      No notifications
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold">
              {mounted ? (user?.firstName?.charAt(0) || user?.fullName?.charAt(0) || "U") : "U"}
            </div>
            <span className="hidden md:block text-sm font-medium">
              {mounted ? (user?.fullName || `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "User") : "User"}
            </span>
            <FaChevronDown className="hidden md:block text-xs text-gray-400" />
          </button>

          <AnimatePresence>
            {showProfile && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-200 py-2 z-50"
              >
                <a
                  href="/settings"
                  className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-indigo-50 transition-colors duration-200"
                >
                  <FaUser className="text-indigo-600" />
                  <span>Profile</span>
                </a>
                {/* <a
                  href="/settings"
                  className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-indigo-50 transition-colors duration-200"
                >
                  <FaCog className="text-indigo-600" />
                  <span>Settings</span>
                </a> */}
                <hr className="my-2 border-gray-100" />
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-colors duration-200 w-full text-left"
                >
                  <FaSignOutAlt />
                  <span>Logout</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </nav>
  );
}
