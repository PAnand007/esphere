"use client";

import React, { useState, useEffect } from "react";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  FunnelIcon,
  XMarkIcon,
  CheckIcon,
} from "@/components/Icons";
import { adminApi, readLocal, writeLocal } from "@/lib/api";

interface FacultyRecord {
  facultyId: number;
  employeeCode: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  phone: string;
  subjectAllotted: string;
}

const INITIAL_FACULTY: FacultyRecord[] = [
  {
    facultyId: 1,
    employeeCode: "FAC-204",
    name: "Dr. Anita Verma",
    email: "anita.verma@abctech.edu",
    department: "Computer Science & Engineering",
    designation: "Associate Professor",
    phone: "+91 98450 11223",
    subjectAllotted: "Operating Systems (CS302)",
  },
  {
    facultyId: 2,
    employeeCode: "FAC-108",
    name: "Dr. R. Ramanujan",
    email: "ramanujan.r@abctech.edu",
    department: "Computer Science & Engineering",
    designation: "Professor & HOD",
    phone: "+91 98450 11224",
    subjectAllotted: "Algorithms & Complexity (CS301)",
  },
  {
    facultyId: 3,
    employeeCode: "FAC-312",
    name: "Prof. Vikram Sen",
    email: "vikram.sen@abctech.edu",
    department: "Electronics & Communication",
    designation: "Assistant Professor",
    phone: "+91 98450 11225",
    subjectAllotted: "VLSI Design & Embedded Sys (EC304)",
  },
  {
    facultyId: 4,
    employeeCode: "FAC-190",
    name: "Dr. Sunita Kulkarni",
    email: "sunita.k@abctech.edu",
    department: "Information Technology",
    designation: "Associate Professor",
    phone: "+91 98450 11226",
    subjectAllotted: "Cloud & Distributed Systems (IT402)",
  },
  {
    facultyId: 5,
    employeeCode: "FAC-245",
    name: "Prof. Rajesh Pillai",
    email: "rajesh.p@abctech.edu",
    department: "Mechanical Engineering",
    designation: "Assistant Professor",
    phone: "+91 98450 11227",
    subjectAllotted: "Thermodynamics & Heat Transfer (ME301)",
  },
];

export default function AdminFacultyPage() {
  const [facultyList, setFacultyList] = useState<FacultyRecord[]>(INITIAL_FACULTY);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"ADD" | "EDIT">("ADD");
  const [activeFacultyId, setActiveFacultyId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    employeeCode: "",
    name: "",
    email: "",
    department: "Computer Science & Engineering",
    designation: "Assistant Professor",
    phone: "",
    subjectAllotted: "",
  });

  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    const saved = readLocal<FacultyRecord[] | null>("edusphere_admin_faculty", null);
    if (saved) Promise.resolve().then(() => setFacultyList(saved));
    async function loadFaculty() {
      try {
        const data = await adminApi.getFaculty();
        if (data && Array.isArray(data) && data.length > 0) {
          const mapped: FacultyRecord[] = data.map((f: any) => ({
            facultyId: f.facultyId,
            employeeCode: f.employeeCode || `FAC-${f.facultyId}`,
            name: f.user?.name || "Faculty " + f.facultyId,
            email: f.user?.email || "faculty@abctech.edu",
            department: f.department || "Computer Science & Engineering",
            designation: f.designation || "Assistant Professor",
            phone: f.phone || "+91 90000 00000",
            subjectAllotted: f.subjectAllotted || "General Academics",
          }));
          setFacultyList(mapped);
        }
      } catch {
      }
    }
    loadFaculty();
  }, []);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleOpenAdd = () => {
    setModalMode("ADD");
    setActiveFacultyId(null);
    setFormData({
      employeeCode: `FAC-${Math.floor(100 + Math.random() * 900)}`,
      name: "",
      email: "",
      department: "Computer Science & Engineering",
      designation: "Assistant Professor",
      phone: "",
      subjectAllotted: "",
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (faculty: FacultyRecord) => {
    setModalMode("EDIT");
    setActiveFacultyId(faculty.facultyId);
    setFormData({
      employeeCode: faculty.employeeCode,
      name: faculty.name,
      email: faculty.email,
      department: faculty.department,
      designation: faculty.designation,
      phone: faculty.phone,
      subjectAllotted: faculty.subjectAllotted,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Are you sure you want to remove faculty record for "${name}"?`)) return;

    try {
      await adminApi.deleteFaculty(id);
    } catch {
    }

    setFacultyList((prev) => {
      const updated = prev.filter((f) => f.facultyId !== id);
      writeLocal("edusphere_admin_faculty", updated);
      return updated;
    });
    showNotification(`Faculty record for ${name} removed.`);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.employeeCode.trim()) return;

    if (modalMode === "ADD") {
      const newRecord: FacultyRecord = {
        facultyId: Date.now(),
        ...formData,
      };
      setFacultyList((prev) => {
        const updated = [newRecord, ...prev];
        writeLocal("edusphere_admin_faculty", updated);
        return updated;
      });
      showNotification(`Registered faculty member ${formData.name} (${formData.employeeCode}).`);
    } else if (modalMode === "EDIT" && activeFacultyId !== null) {
      setFacultyList((prev) => {
        const updated = prev.map((f) => (f.facultyId === activeFacultyId ? { ...f, ...formData } : f));
        writeLocal("edusphere_admin_faculty", updated);
        return updated;
      });
      showNotification(`Updated faculty record for ${formData.name}.`);
    }

    setIsModalOpen(false);
  };

  const filteredFaculty = facultyList.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.employeeCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.subjectAllotted.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDept === "ALL" || f.department.includes(selectedDept);
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Faculty Directory &amp; Academic Staff
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Endpoint: <code className="bg-slate-100 text-blue-700 px-1 py-0.5 rounded font-mono text-xs">/api/admin/faculty</code> &bull; Total Staff: {facultyList.length} Professors &amp; Lecturers
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="text-xs font-bold px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          Add Faculty Member
        </button>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600" />
          {notification}
        </div>
      )}

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-2">
          <FunnelIcon className="w-4 h-4 text-slate-400" />
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-800 font-medium focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
          >
            <option value="ALL">All Departments</option>
            <option value="Computer Science">Computer Science &amp; Eng</option>
            <option value="Electronics">Electronics &amp; Comm</option>
            <option value="Information Tech">Information Technology</option>
            <option value="Mechanical">Mechanical Engineering</option>
          </select>
        </div>

        <div className="relative w-full sm:w-80">
          <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Employee Code, Name, Subject..."
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-slate-900 focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Emp Code</th>
                <th className="px-4 py-3">Faculty Name</th>
                <th className="px-4 py-3">Department &amp; Title</th>
                <th className="px-4 py-3">Primary Subject</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredFaculty.map((f) => (
                <tr key={f.facultyId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-indigo-700">
                    {f.employeeCode}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{f.name}</div>
                    <div className="text-[11px] text-slate-400">{f.email}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    <div className="font-semibold">{f.designation}</div>
                    <div className="text-[11px] text-slate-500">{f.department}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {f.subjectAllotted}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600 font-mono text-[11px]">
                    {f.phone}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(f)}
                        className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                        title="Edit Faculty"
                      >
                        <PencilSquareIcon className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(f.facultyId, f.name)}
                        className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                        title="Delete Faculty"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredFaculty.length === 0 && (
          <div className="p-8 text-center text-slate-400 text-xs">
            No faculty members match your query.
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h2 className="text-base font-bold text-slate-900">
                {modalMode === "ADD" ? "Add Faculty Member" : `Edit Faculty: ${formData.employeeCode}`}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Employee Code</label>
                  <input
                    type="text"
                    required
                    value={formData.employeeCode}
                    onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
                    className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Full Name &amp; Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Anita Verma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="faculty@abctech.edu"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+91 98450 00000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="Computer Science & Engineering">Computer Science &amp; Eng</option>
                    <option value="Electronics & Communication">Electronics &amp; Comm</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Designation</label>
                  <select
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="Professor & HOD">Professor &amp; HOD</option>
                    <option value="Professor">Professor</option>
                    <option value="Associate Professor">Associate Professor</option>
                    <option value="Assistant Professor">Assistant Professor</option>
                    <option value="Lab Instructor">Lab Instructor</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Subject Allotted</label>
                <input
                  type="text"
                  placeholder="e.g. Operating Systems (CS302)"
                  value={formData.subjectAllotted}
                  onChange={(e) => setFormData({ ...formData, subjectAllotted: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-xs cursor-pointer"
                >
                  {modalMode === "ADD" ? "Save Faculty" : "Update Faculty"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

