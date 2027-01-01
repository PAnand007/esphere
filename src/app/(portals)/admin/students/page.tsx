"use client";

import React, { useState, useEffect } from "react";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
} from "@/components/Icons";
import { adminApi } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { StatusBanner } from "@/components/ui/StatusBanner";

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
  const [loaded, setLoaded] = useState(false);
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

  const [banner, setBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
              branch:
                s.course?.branch || s.course?.courseName || "Unassigned",
              semester: s.currentSemester || 1,
              batch: s.batch || "-",
              status: "ACTIVE",
            }))
          );
        }
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load student records."
        );
      } finally {
        setLoaded(true);
      }
    }
    void loadData();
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
    if (!window.confirm(`Remove student record for "${name}"?`)) return;
    setErrorMsg(null);
    setBanner(null);

    try {
      await adminApi.deleteStudent(id);
      setStudents((prev) => prev.filter((s) => s.studentId !== id));
      setBanner(`Removed student record for ${name}.`);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not remove student."
      );
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.rollNo.trim()) return;
    setErrorMsg(null);
    setBanner(null);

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
          branch:
            res.course?.branch || res.course?.courseName || formData.branch,
          semester: res.currentSemester || formData.semester,
          batch: res.batch || formData.batch,
          status: formData.status,
        };
        setStudents((prev) => [newRecord, ...prev]);
        setBanner(`Enrolled student ${formData.name} (${formData.rollNo}).`);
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
                  branch:
                    res.course?.branch ||
                    res.course?.courseName ||
                    formData.branch,
                }
              : s
          )
        );
        setBanner(`Updated student ${formData.name}.`);
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not save student record."
      );
    }
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBranch =
      selectedBranch === "ALL" || s.branch === selectedBranch;
    const matchesSemester =
      selectedSemester === "ALL" ||
      s.semester.toString() === selectedSemester;
    return matchesSearch && matchesBranch && matchesSemester;
  });

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Student Records
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            {loaded
              ? `${students.length} enrolled students`
              : "Loading student registry..."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              void adminApi
                .exportStudentsCsv()
                .catch((err: unknown) =>
                  setErrorMsg(
                    err instanceof Error
                      ? err.message
                      : "Could not export students CSV."
                  )
                )
            }
            className="erp-btn-secondary text-xs font-semibold px-3.5 py-2 flex items-center gap-1.5"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="erp-btn-primary text-xs font-bold px-4 py-2 flex items-center gap-1.5"
          >
            <PlusIcon className="w-4 h-4" />
            Enroll Student
          </button>
        </div>
      </div>

      {banner && <StatusBanner tone="ok">{banner}</StatusBanner>}
      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="erp-panel p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-ink-muted">
            <FunnelIcon className="w-4 h-4" />
            <span className="font-semibold">Filter:</span>
          </div>

          <select
            aria-label="Filter by department"
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="text-xs bg-surface-muted border border-line rounded-sm px-2.5 py-1.5 text-ink font-medium"
          >
            <option value="ALL">All Departments</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Electronics & Comm">Electronics &amp; Comm</option>
            <option value="Information Technology">
              Information Technology
            </option>
            <option value="Mechanical Engineering">
              Mechanical Engineering
            </option>
          </select>

          <select
            aria-label="Filter by semester"
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="text-xs bg-surface-muted border border-line rounded-sm px-2.5 py-1.5 text-ink font-medium"
          >
            <option value="ALL">All Semesters</option>
            <option value="3">Semester 3</option>
            <option value="5">Semester 5</option>
            <option value="7">Semester 7</option>
          </select>
        </div>

        <div className="relative w-full lg:w-80">
          <MagnifyingGlassIcon className="w-4 h-4 text-ink-muted absolute left-3 top-2.5" />
          <input
            aria-label="Search students"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search roll number, name, email..."
            className="erp-input text-xs pl-9"
          />
        </div>
      </div>

      <div className="erp-ledger">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
              <tr>
                <th className="px-4 py-3">Roll Number</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Program / Batch</th>
                <th className="px-4 py-3 text-center">Semester</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-ink-muted">
                    {loaded
                      ? "No students match the selected filters."
                      : "Loading student records..."}
                  </td>
                </tr>
              ) : (
                filteredStudents.map((st) => (
                  <tr key={st.studentId} className="hover:bg-surface-muted">
                    <td className="px-4 py-3 font-mono font-bold text-accent">
                      {st.rollNo}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-ink">{st.name}</div>
                      <div className="text-[11px] font-mono text-ink-muted">
                        {st.email}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink">
                      <div>{st.branch}</div>
                      <div className="text-[10px] font-mono text-ink-muted">
                        Batch {st.batch}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center font-mono font-bold text-ink">
                      Sem {st.semester}
                    </td>
                    <td className="px-4 py-3 text-ink-muted font-mono text-[11px]">
                      {st.phoneNo}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`erp-stamp ${
                          st.status === "ACTIVE"
                            ? "erp-stamp-ok"
                            : st.status === "PENDING_DUES"
                            ? "erp-stamp-warn"
                            : "erp-stamp-err"
                        }`}
                      >
                        {st.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(st)}
                          className="p-1.5 text-ink-muted hover:text-accent rounded-sm cursor-pointer"
                          title="Edit student"
                          aria-label={`Edit ${st.name}`}
                        >
                          <PencilSquareIcon className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(st.studentId, st.name)}
                          className="p-1.5 text-ink-muted hover:text-err rounded-sm cursor-pointer"
                          title="Remove student"
                          aria-label={`Remove ${st.name}`}
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          modalMode === "ADD"
            ? "Enroll Student"
            : `Edit Student: ${formData.rollNo}`
        }
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="stu-roll"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Roll Number
              </label>
              <input
                id="stu-roll"
                type="text"
                required
                value={formData.rollNo}
                onChange={(e) =>
                  setFormData({ ...formData, rollNo: e.target.value })
                }
                className="erp-input text-xs font-mono font-bold"
              />
            </div>
            <div>
              <label
                htmlFor="stu-name"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Full Name
              </label>
              <input
                id="stu-name"
                type="text"
                required
                placeholder="Ramesh Kumar"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="erp-input text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="stu-email"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Institute Email
              </label>
              <input
                id="stu-email"
                type="email"
                required
                placeholder="student@abctech.edu"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="erp-input text-xs"
              />
            </div>
            <div>
              <label
                htmlFor="stu-phone"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Phone Number
              </label>
              <input
                id="stu-phone"
                type="text"
                placeholder="+91 98765 00000"
                value={formData.phoneNo}
                onChange={(e) =>
                  setFormData({ ...formData, phoneNo: e.target.value })
                }
                className="erp-input text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="stu-branch"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Branch
              </label>
              <select
                id="stu-branch"
                value={formData.branch}
                onChange={(e) =>
                  setFormData({ ...formData, branch: e.target.value })
                }
                className="erp-input text-xs"
              >
                <option value="Computer Science">Computer Science</option>
                <option value="Electronics & Comm">
                  Electronics &amp; Comm
                </option>
                <option value="Information Technology">
                  Information Technology
                </option>
                <option value="Mechanical Engineering">
                  Mechanical Engineering
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="stu-sem"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Semester
              </label>
              <select
                id="stu-sem"
                value={formData.semester}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    semester: Number(e.target.value),
                  })
                }
                className="erp-input text-xs"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>
                    Sem {sem}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="stu-status"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Status
              </label>
              <select
                id="stu-status"
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as StudentRecord["status"],
                  })
                }
                className="erp-input text-xs"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="PENDING_DUES">PENDING DUES</option>
                <option value="BACKLOG">BACKLOG</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-line flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="erp-btn-secondary px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button type="submit" className="erp-btn-primary px-4 py-2 font-bold">
              {modalMode === "ADD" ? "Enroll Student" : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
