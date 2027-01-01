"use client";

import React, { useState, useEffect } from "react";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  FunnelIcon,
} from "@/components/Icons";
import { adminApi } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { StatusBanner } from "@/components/ui/StatusBanner";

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

export default function AdminFacultyPage() {
  const [facultyList, setFacultyList] = useState<FacultyRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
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

  const [banner, setBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadFaculty() {
      try {
        const data = await adminApi.getFaculty();
        if (Array.isArray(data)) {
          setFacultyList(
            data.map((f: any) => ({
              facultyId: f.facultyId,
              employeeCode: f.employeeCode || `FAC-${f.facultyId}`,
              name: f.user?.name || `Faculty ${f.facultyId}`,
              email: f.user?.email || "-",
              department: f.department || "Unassigned",
              designation: f.designation || "-",
              phone: f.phone || "-",
              subjectAllotted: f.subjectAllotted || "-",
            }))
          );
        }
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load faculty records."
        );
      } finally {
        setLoaded(true);
      }
    }
    void loadFaculty();
  }, []);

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
    if (!window.confirm(`Remove faculty record for "${name}"?`)) return;
    setErrorMsg(null);
    setBanner(null);

    try {
      await adminApi.deleteFaculty(id);
      setFacultyList((prev) => prev.filter((f) => f.facultyId !== id));
      setBanner(`Removed faculty record for ${name}.`);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not delete faculty record."
      );
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.employeeCode.trim()) return;
    setErrorMsg(null);
    setBanner(null);

    try {
      if (modalMode === "ADD") {
        const res = await adminApi.createFaculty(formData);
        const newRecord: FacultyRecord = {
          facultyId: res.facultyId,
          employeeCode: res.employeeCode || formData.employeeCode,
          name: res.user?.name || formData.name,
          email: res.user?.email || formData.email,
          department: res.department || formData.department,
          designation: res.designation || formData.designation,
          phone: res.phone || formData.phone,
          subjectAllotted: res.subjectAllotted || formData.subjectAllotted,
        };
        setFacultyList((prev) => [newRecord, ...prev]);
        setBanner(
          `Added faculty member ${formData.name} (${formData.employeeCode}).`
        );
      } else if (modalMode === "EDIT" && activeFacultyId !== null) {
        await adminApi.updateFaculty(activeFacultyId, formData);
        setFacultyList((prev) =>
          prev.map((f) =>
            f.facultyId === activeFacultyId ? { ...f, ...formData } : f
          )
        );
        setBanner(`Updated faculty record for ${formData.name}.`);
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not save faculty record."
      );
    }
  };

  const filteredFaculty = facultyList.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.employeeCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.subjectAllotted.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept =
      selectedDept === "ALL" || f.department.includes(selectedDept);
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Faculty Directory
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            {loaded
              ? `${facultyList.length} faculty members`
              : "Loading faculty directory..."}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="erp-btn-primary text-xs font-bold px-4 py-2 flex items-center gap-1.5"
        >
          <PlusIcon className="w-4 h-4" />
          Add Faculty
        </button>
      </div>

      {banner && <StatusBanner tone="ok">{banner}</StatusBanner>}
      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="erp-panel p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-2">
          <FunnelIcon className="w-4 h-4 text-ink-muted" />
          <select
            aria-label="Filter by department"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="text-xs bg-surface-muted border border-line rounded-sm px-3 py-1.5 text-ink font-medium"
          >
            <option value="ALL">All Departments</option>
            <option value="Computer Science">Computer Science &amp; Eng</option>
            <option value="Electronics">Electronics &amp; Comm</option>
            <option value="Information Tech">Information Technology</option>
            <option value="Mechanical">Mechanical Engineering</option>
          </select>
        </div>

        <div className="relative w-full sm:w-80">
          <MagnifyingGlassIcon className="w-4 h-4 text-ink-muted absolute left-3 top-2.5" />
          <input
            aria-label="Search faculty"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search employee code, name, subject..."
            className="erp-input text-xs pl-9"
          />
        </div>
      </div>

      <div className="erp-ledger">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
              <tr>
                <th className="px-4 py-3">Emp Code</th>
                <th className="px-4 py-3">Faculty Name</th>
                <th className="px-4 py-3">Designation &amp; Department</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {filteredFaculty.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-ink-muted">
                    {loaded
                      ? "No faculty members match your query."
                      : "Loading faculty records..."}
                  </td>
                </tr>
              ) : (
                filteredFaculty.map((f) => (
                  <tr key={f.facultyId} className="hover:bg-surface-muted">
                    <td className="px-4 py-3 font-mono font-bold text-accent">
                      {f.employeeCode}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-ink">{f.name}</div>
                      <div className="text-[11px] font-mono text-ink-muted">
                        {f.email}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink">
                      <div className="font-semibold">{f.designation}</div>
                      <div className="text-[11px] text-ink-muted">
                        {f.department}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-ink">
                      {f.subjectAllotted}
                    </td>
                    <td className="px-4 py-3 text-ink-muted font-mono text-[11px]">
                      {f.phone}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(f)}
                          className="p-1.5 text-ink-muted hover:text-accent rounded-sm cursor-pointer"
                          title="Edit faculty"
                          aria-label={`Edit ${f.name}`}
                        >
                          <PencilSquareIcon className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(f.facultyId, f.name)}
                          className="p-1.5 text-ink-muted hover:text-err rounded-sm cursor-pointer"
                          title="Delete faculty"
                          aria-label={`Remove ${f.name}`}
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
            ? "Add Faculty Member"
            : `Edit Faculty: ${formData.employeeCode}`
        }
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="fac-code"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Employee Code
              </label>
              <input
                id="fac-code"
                type="text"
                required
                value={formData.employeeCode}
                onChange={(e) =>
                  setFormData({ ...formData, employeeCode: e.target.value })
                }
                className="erp-input text-xs font-mono font-bold"
              />
            </div>
            <div>
              <label
                htmlFor="fac-name"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Full Name
              </label>
              <input
                id="fac-name"
                type="text"
                required
                placeholder="Dr. Anita Verma"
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
                htmlFor="fac-email"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Email Address
              </label>
              <input
                id="fac-email"
                type="email"
                required
                placeholder="faculty@abctech.edu"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="erp-input text-xs"
              />
            </div>
            <div>
              <label
                htmlFor="fac-phone"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Phone Number
              </label>
              <input
                id="fac-phone"
                type="text"
                placeholder="+91 98450 00000"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="erp-input text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="fac-dept"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Department
              </label>
              <select
                id="fac-dept"
                value={formData.department}
                onChange={(e) =>
                  setFormData({ ...formData, department: e.target.value })
                }
                className="erp-input text-xs"
              >
                <option value="Computer Science & Engineering">
                  Computer Science &amp; Eng
                </option>
                <option value="Electronics & Communication">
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
                htmlFor="fac-desig"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Designation
              </label>
              <select
                id="fac-desig"
                value={formData.designation}
                onChange={(e) =>
                  setFormData({ ...formData, designation: e.target.value })
                }
                className="erp-input text-xs"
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
            <label
              htmlFor="fac-subject"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Subject Allotted
            </label>
            <input
              id="fac-subject"
              type="text"
              placeholder="Operating Systems (CS302)"
              value={formData.subjectAllotted}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  subjectAllotted: e.target.value,
                })
              }
              className="erp-input text-xs"
            />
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
              {modalMode === "ADD" ? "Save Faculty" : "Update Faculty"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
