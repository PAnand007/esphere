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

interface StudentRecord {
  studentId: number;
  rollNo: string;
  name: string;
  email: string;
  phoneNo: string;
  branch: string;
  semester: number;
  batch: string;
  status: "ACTIVE" | "PENDING_DUES" | "BACKLOG";
}

const INITIAL_STUDENTS: StudentRecord[] = [
  {
    studentId: 1,
    rollNo: "21CS1001",
    name: "Aarav Patel",
    email: "aarav.p@abctech.edu",
    phoneNo: "+91 98765 43210",
    branch: "Computer Science",
    semester: 5,
    batch: "2023-2027",
    status: "ACTIVE",
  },
  {
    studentId: 2,
    rollNo: "21CS1002",
    name: "Ananya Iyer",
    email: "ananya.i@abctech.edu",
    phoneNo: "+91 98765 43211",
    branch: "Computer Science",
    semester: 5,
    batch: "2023-2027",
    status: "ACTIVE",
  },
  {
    studentId: 3,
    rollNo: "21EC1015",
    name: "Rohan Gupta",
    email: "rohan.g@abctech.edu",
    phoneNo: "+91 98765 43212",
    branch: "Electronics & Comm",
    semester: 5,
    batch: "2023-2027",
    status: "PENDING_DUES",
  },
  {
    studentId: 4,
    rollNo: "21IT1024",
    name: "Sneha Reddy",
    email: "sneha.r@abctech.edu",
    phoneNo: "+91 98765 43213",
    branch: "Information Technology",
    semester: 5,
    batch: "2023-2027",
    status: "ACTIVE",
  },
  {
    studentId: 5,
    rollNo: "21ME1032",
    name: "Vikram Malhotra",
    email: "vikram.m@abctech.edu",
    phoneNo: "+91 98765 43214",
    branch: "Mechanical Engineering",
    semester: 5,
    batch: "2023-2027",
    status: "BACKLOG",
  },
  {
    studentId: 6,
    rollNo: "22CS2008",
    name: "Pooja Hegde",
    email: "pooja.h@abctech.edu",
    phoneNo: "+91 98765 43215",
    branch: "Computer Science",
    semester: 3,
    batch: "2024-2028",
    status: "ACTIVE",
  },
];

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<StudentRecord[]>(INITIAL_STUDENTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("ALL");
  const [selectedSemester, setSelectedSemester] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"ADD" | "EDIT">("ADD");
  const [activeStudentId, setActiveStudentId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    rollNo: "",
    name: "",
    email: "",
    phoneNo: "",
    branch: "Computer Science",
    semester: 5,
    batch: "2023-2027",
    status: "ACTIVE" as StudentRecord["status"],
  });

  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    const saved = readLocal<StudentRecord[] | null>("edusphere_admin_students", null);
    if (saved) Promise.resolve().then(() => setStudents(saved));
    async function loadData() {
      try {
        const data = await adminApi.getStudents();
        if (data && Array.isArray(data) && data.length > 0) {
          const mapped: StudentRecord[] = data.map((s: any) => ({
            studentId: s.studentId,
            rollNo: s.rollNo,
            name: s.user?.name || "Student " + s.studentId,
            email: s.user?.email || "student@abctech.edu",
            phoneNo: s.phoneNo || "+91 90000 00000",
            branch: s.course?.courseName || "Engineering",
            semester: s.currentSemester || 5,
            batch: s.batch || "2023-2027",
            status: "ACTIVE",
          }));
          setStudents(mapped);
        }
      } catch {
      }
    }
    loadData();
  }, []);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleOpenAdd = () => {
    setModalMode("ADD");
    setActiveStudentId(null);
    setFormData({
      rollNo: `21CS${Math.floor(1000 + Math.random() * 9000)}`,
      name: "",
      email: "",
      phoneNo: "",
      branch: "Computer Science",
      semester: 5,
      batch: "2023-2027",
      status: "ACTIVE",
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (student: StudentRecord) => {
    setModalMode("EDIT");
    setActiveStudentId(student.studentId);
    setFormData({
      rollNo: student.rollNo,
      name: student.name,
      email: student.email,
      phoneNo: student.phoneNo,
      branch: student.branch,
      semester: student.semester,
      batch: student.batch,
      status: student.status,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Are you sure you want to remove student "${name}"?`)) return;

    try {
      await adminApi.deleteStudent(id);
    } catch {
    }

    setStudents((prev) => {
      const updated = prev.filter((s) => s.studentId !== id);
      writeLocal("edusphere_admin_students", updated);
      return updated;
    });
    showNotification(`Student record for ${name} removed.`);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.rollNo.trim()) return;

    if (modalMode === "ADD") {
      const newRecord: StudentRecord = {
        studentId: Date.now(),
        ...formData,
      };
      setStudents((prev) => {
        const updated = [newRecord, ...prev];
        writeLocal("edusphere_admin_students", updated);
        return updated;
      });
      showNotification(`Enrolled student ${formData.name} (${formData.rollNo}).`);
    } else if (modalMode === "EDIT" && activeStudentId !== null) {
      setStudents((prev) => {
        const updated = prev.map((s) => (s.studentId === activeStudentId ? { ...s, ...formData } : s));
        writeLocal("edusphere_admin_students", updated);
        return updated;
      });
      showNotification(`Updated student ${formData.name}.`);
    }

    setIsModalOpen(false);
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBranch = selectedBranch === "ALL" || s.branch === selectedBranch;
    const matchesSemester =
      selectedSemester === "ALL" || s.semester.toString() === selectedSemester;
    return matchesSearch && matchesBranch && matchesSemester;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Student Records &amp; Enrollment Registry
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Endpoint: <code className="bg-slate-100 text-blue-700 px-1 py-0.5 rounded font-mono text-xs">/api/admin/students</code> &bull; Total Registered: {students.length} Students
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="text-xs font-bold px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          Enroll New Student
        </button>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600" />
          {notification}
        </div>
      )}

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <FunnelIcon className="w-4 h-4" />
            <span className="font-semibold">Filter:</span>
          </div>

          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-medium focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
          >
            <option value="ALL">All Departments</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Electronics & Comm">Electronics &amp; Comm</option>
            <option value="Information Technology">Information Technology</option>
            <option value="Mechanical Engineering">Mechanical Engineering</option>
          </select>

          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-medium focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
          >
            <option value="ALL">All Semesters</option>
            <option value="3">Semester 3</option>
            <option value="5">Semester 5</option>
            <option value="7">Semester 7</option>
          </select>
        </div>

        <div className="relative w-full lg:w-80">
          <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Roll No, Name or Email..."
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-slate-900 focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Roll Number</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Course / Branch</th>
                <th className="px-4 py-3 text-center">Semester</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredStudents.map((st) => (
                <tr key={st.studentId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-blue-700">
                    {st.rollNo}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{st.name}</div>
                    <div className="text-[11px] text-slate-400">{st.email}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    <div>{st.branch}</div>
                    <div className="text-[10px] text-slate-400">Batch {st.batch}</div>
                  </td>
                  <td className="px-4 py-3 text-center font-bold text-slate-800">
                    Sem {st.semester}
                  </td>
                  <td className="px-4 py-3 text-slate-600 font-mono text-[11px]">
                    {st.phoneNo}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        st.status === "ACTIVE"
                          ? "bg-emerald-100 text-emerald-800"
                          : st.status === "PENDING_DUES"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {st.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(st)}
                        className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                        title="Edit Student"
                      >
                        <PencilSquareIcon className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(st.studentId, st.name)}
                        className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                        title="Delete Student"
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

        {filteredStudents.length === 0 && (
          <div className="p-8 text-center text-slate-400 text-xs">
            No students match the selected filters or search query.
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h2 className="text-base font-bold text-slate-900">
                {modalMode === "ADD" ? "Enroll New Student" : `Edit Student: ${formData.rollNo}`}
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
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Roll Number</label>
                  <input
                    type="text"
                    required
                    value={formData.rollNo}
                    onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                    className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Institutional Email</label>
                  <input
                    type="email"
                    required
                    placeholder="student@abctech.edu"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+91 98765 00000"
                    value={formData.phoneNo}
                    onChange={(e) => setFormData({ ...formData, phoneNo: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Branch</label>
                  <select
                    value={formData.branch}
                    onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electronics & Comm">Electronics &amp; Comm</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Semester</label>
                  <select
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value={1}>Sem 1</option>
                    <option value={2}>Sem 2</option>
                    <option value={3}>Sem 3</option>
                    <option value={4}>Sem 4</option>
                    <option value={5}>Sem 5</option>
                    <option value={6}>Sem 6</option>
                    <option value={7}>Sem 7</option>
                    <option value={8}>Sem 8</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Academic Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as StudentRecord["status"] })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="PENDING_DUES">PENDING DUES</option>
                    <option value="BACKLOG">BACKLOG</option>
                  </select>
                </div>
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
                  {modalMode === "ADD" ? "Save Student" : "Update Records"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

