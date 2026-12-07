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
  ArrowDownTrayIcon,
} from "@/components/Icons";
import { adminApi } from "@/lib/api";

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

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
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

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  useEffect(() => {
    async function loadData() {
      try {
        const data = await adminApi.getStudents();
        if (Array.isArray(data)) {
          setStudents(
            data.map((s: any) => ({
              studentId: s.studentId,
              rollNo: s.rollNo,
              name: s.user?.name || s.rollNo,
              email: s.user?.email || "-",
              phoneNo: s.phoneNo || "-",
              branch: s.course?.branch || s.course?.courseName || "Unassigned",
              semester: s.currentSemester || 1,
              batch: s.batch || "-",
              status: "ACTIVE",
            }))
          );
        }
      } catch (err: unknown) {
        showNotification(err instanceof Error ? err.message : "Failed to load students.");
      }
    }
    loadData();
  }, []);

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
      setStudents((prev) => prev.filter((s) => s.studentId !== id));
      showNotification(`Student record for ${name} removed.`);
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Failed to remove student.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.rollNo.trim()) return;

    try {
      if (modalMode === "ADD") {
        const res = await adminApi.createStudent({
          rollNo: formData.rollNo,
          name: formData.name,
          email: formData.email,
          phoneNo: formData.phoneNo,
          branch: formData.branch,
          currentSemester: formData.semester,
          batch: formData.batch,
        });
        const newRecord: StudentRecord = {
          studentId: res.studentId,
          rollNo: res.rollNo,
          name: res.user?.name || formData.name,
          email: res.user?.email || formData.email,
          phoneNo: res.phoneNo || formData.phoneNo,
          branch: res.course?.branch || res.course?.courseName || formData.branch,
          semester: res.currentSemester || formData.semester,
          batch: res.batch || formData.batch,
          status: formData.status,
        };
        setStudents((prev) => [newRecord, ...prev]);
        showNotification(`Enrolled student ${formData.name} (${formData.rollNo}).`);
      } else if (modalMode === "EDIT" && activeStudentId !== null) {
        const res = await adminApi.updateStudent(activeStudentId, {
          rollNo: formData.rollNo,
          name: formData.name,
          email: formData.email,
          phoneNo: formData.phoneNo,
          branch: formData.branch,
          currentSemester: formData.semester,
          batch: formData.batch,
        });
        setStudents((prev) =>
          prev.map((s) =>
            s.studentId === activeStudentId
              ? {
                  ...s,
                  ...formData,
                  branch: res.course?.branch || res.course?.courseName || formData.branch,
                }
              : s
          )
        );
        showNotification(`Updated student ${formData.name}.`);
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Failed to save student.");
    }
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
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            Student Records &amp; Enrollment Registry
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Total Enrolled: {students.length} students
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              void adminApi
                .exportStudentsCsv()
                .catch((err: unknown) =>
                  showNotification(
                    err instanceof Error ? err.message : "Could not export students CSV."
                  )
                )
            }
            className="text-xs font-semibold px-3.5 py-2.5 border border-[#D9D4CA] bg-[#F9F8F5] text-[#141B24] rounded-sm hover:border-[#1B365D] flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="text-xs font-bold px-4 py-2.5 bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            Enroll New Student
          </button>
        </div>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600" />
          {notification}
        </div>
      )}

      <div className="bg-white p-4 rounded border border-[#D9D4CA] flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <FunnelIcon className="w-4 h-4" />
            <span className="font-semibold">Filter:</span>
          </div>

          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="text-xs bg-[#F9F8F5] border border-[#D9D4CA] rounded px-2.5 py-1.5 text-slate-800 font-medium focus:ring-2 focus:ring-[#1B365D] focus:outline-hidden"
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
            className="text-xs bg-[#F9F8F5] border border-[#D9D4CA] rounded px-2.5 py-1.5 text-slate-800 font-medium focus:ring-2 focus:ring-[#1B365D] focus:outline-hidden"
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
            className="w-full text-xs bg-[#F9F8F5] border border-[#D9D4CA] rounded pl-9 pr-3 py-2 text-[#141B24] focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-[#1B365D]"
          />
        </div>
      </div>

      <div className="bg-white rounded border border-[#D9D4CA] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F9F8F5] text-slate-600 border-b border-[#D9D4CA] font-bold uppercase text-[10px] tracking-wider">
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
                <tr key={st.studentId} className="hover:bg-[#F9F8F5]/80 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-[#1B365D]">
                    {st.rollNo}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#141B24]">{st.name}</div>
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
                        className="p-1.5 text-slate-600 hover:text-[#1B365D] hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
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
        <div className="fixed inset-0 bg-[#141B24]/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded border border-[#D9D4CA] max-w-lg w-full overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#D9D4CA] flex items-center justify-between bg-[#F9F8F5]">
              <h2 className="text-base font-bold text-[#141B24]">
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
                    className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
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
                    className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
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
                    className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+91 98765 00000"
                    value={formData.phoneNo}
                    onChange={(e) => setFormData({ ...formData, phoneNo: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Branch</label>
                  <select
                    value={formData.branch}
                    onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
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
                    className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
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
                    className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="PENDING_DUES">PENDING DUES</option>
                    <option value="BACKLOG">BACKLOG</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-[#D9D4CA] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-[#1B365D] text-white rounded hover:bg-[#142947] cursor-pointer"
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

