import React, { useEffect, useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Plus,
  Users,
  ArrowLeft,
  RefreshCw,
  Wrench,
  ShieldCheck,
  Clock,
  Sparkles,
  ChevronRight,
} from "lucide-react";

import { MechanicCard } from "./MechanicCard";
import { CreateMechanic } from "./CreateMechanic";
import { EditMechanics } from "./EditMechanics";
import { DeleteMechanic } from "./DeleteMechanic";
import { RejectMechanics } from "./RejectMechanics";

import { GetAllMechanicsThunk } from "../../../Store/Admin/MechanicManagement/MechanicManagementApi";
import { openCreateMechanicPopup } from "../../../Store/Admin/MechanicManagement/MechanicManagementSlice";

const statusFilters = [
  { label: "All", value: "all" },
  { label: "Approved", value: "approved" },
  { label: "Pending Approval", value: "pending" },
  { label: "Available Now", value: "available" },
];

export const Mechanics = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    mechanics = [],
    isCreateMechanicPopupOpen,
    isEditMechanicPopupOpen,
    isDeleteMechanicPopupOpen,
    isRejectMechanicPopupOpen,
    loading,
  } = useSelector((state) => state.mechanicManagementReducer);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Fetch Mechanics
  useEffect(() => {
    dispatch(GetAllMechanicsThunk());
  }, [dispatch]);

  // Derived Statistics
  const approvedCount = useMemo(
    () => mechanics.filter((m) => m.isApproved).length,
    [mechanics],
  );

  const pendingCount = useMemo(
    () => mechanics.filter((m) => !m.isApproved).length,
    [mechanics],
  );

  const uniqueServicesCount = useMemo(
    () => new Set(mechanics.flatMap((m) => m.services || [])).size,
    [mechanics],
  );

  // Search & Status Filter
  const filteredMechanics = useMemo(() => {
    const value = search.trim().toLowerCase();

    return mechanics.filter((mechanic) => {
      if (statusFilter === "approved" && !mechanic.isApproved) return false;
      if (statusFilter === "pending" && mechanic.isApproved) return false;
      if (statusFilter === "available" && !mechanic.isAvailable) return false;

      if (!value) return true;

      const user = mechanic.user || {};

      const searchableData = [
        user.name,
        user.email,
        user.phone,
        mechanic.shopName,
        mechanic.services?.join(" "),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableData.includes(value);
    });
  }, [mechanics, search, statusFilter]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes fxAdminFadeUp {
          0%   { opacity: 0; transform: translateY(16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes fxAdminPing {
          0%   { transform: scale(1); opacity: 0.75; }
          80%, 100% { transform: scale(2.3); opacity: 0; }
        }
        @keyframes fxAdminShimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes fxAdminSpin {
          to { transform: rotate(360deg); }
        }

        .fx-admin-up {
          animation: fxAdminFadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .fx-admin-ping {
          animation: fxAdminPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        .fx-admin-orbit {
          animation: fxAdminSpin 22s linear infinite;
        }
        .fx-admin-shimmer {
          background: linear-gradient(90deg, #0D3B38, #EAB308, #FACC15, #EAB308, #0D3B38);
          background-size: 200% 100%;
          animation: fxAdminShimmer 4.2s linear infinite;
        }
        .fx-admin-hero-bg {
          background:
            radial-gradient(circle at 92% 10%, rgba(234, 179, 8, 0.24), transparent 46%),
            linear-gradient(125deg, #072422 0%, #0D3B38 55%, #134E4A 100%);
        }
        .fx-admin-grid {
          background-image:
            linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
          background-size: 28px 28px;
        }
        .fx-admin-bg {
          background-color: #FAF9F6;
          background-image: radial-gradient(rgba(13, 59, 56, 0.07) 1.1px, transparent 1.1px);
          background-size: 24px 24px;
        }

        @media (prefers-reduced-motion: reduce) {
          [class*="fx-admin-"] { animation: none !important; }
        }
      `}</style>

      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="fx-admin-bg min-h-screen p-4 text-[#141413] md:p-6 lg:p-8"
      >
        {/* ================= POPUPS ================= */}
        {isCreateMechanicPopupOpen && <CreateMechanic />}
        {isEditMechanicPopupOpen && <EditMechanics />}
        {isDeleteMechanicPopupOpen && <DeleteMechanic />}
        {isRejectMechanicPopupOpen && <RejectMechanics />}

        {/* ================= MAIN CONTAINER ================= */}
        <div className="mx-auto max-w-[1600px] space-y-6">
          {/* Top Back Action */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate(-1)}
              title="Go Back"
              className="group inline-flex items-center gap-2 rounded-xl border border-[#E2DFD7] bg-white px-3.5 py-2 text-xs font-extrabold text-[#0D3B38] shadow-2xs transition hover:border-[#0D3B38] hover:bg-[#F1F6F4] sm:text-sm"
            >
              <ArrowLeft
                size={16}
                className="transition-transform duration-200 group-hover:-translate-x-0.5"
              />
              <span>Back</span>
            </button>

            <span className="hidden text-xs font-semibold text-[#71717A] sm:inline-flex sm:items-center sm:gap-1.5">
              <span>Admin Panel</span>
              <ChevronRight size={13} />
              <span className="font-extrabold text-[#0D3B38]">
                Mechanic Management
              </span>
            </span>
          </div>

          {/* ================= HERO HEADER BANNER ================= */}
          <div className="fx-admin-up fx-admin-hero-bg relative overflow-hidden rounded-[28px] border border-[#E2DFD7]/40 text-white shadow-[0_22px_55px_rgba(7,36,34,0.28)]">
            <div className="fx-admin-grid pointer-events-none absolute inset-0" />
            <div className="fx-admin-orbit pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full border-[2px] border-dashed border-[#EAB308]/25" />

            <div className="relative flex flex-col gap-5 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/40 bg-white/10 text-[#EAB308] backdrop-blur-xs">
                  <Wrench size={27} />
                </div>

                <div>
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#EAB308]/35 bg-white/10 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#EAB308] backdrop-blur-xs">
                    <span className="relative flex h-2 w-2">
                      <span className="fx-admin-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    <span>Admin Panel</span>
                    <ChevronRight size={12} className="opacity-75" />
                    <span>Mechanics</span>
                  </div>

                  <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl md:text-4xl">
                    Mechanic Management
                  </h1>

                  <p className="mt-1.5 max-w-xl text-xs font-medium leading-5 text-white/80 sm:text-sm">
                    Manage, verify, and monitor all registered mechanics and
                    service workshops across FixNear.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => dispatch(GetAllMechanicsThunk())}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-extrabold text-white backdrop-blur-xs transition hover:border-[#EAB308] hover:bg-white/15 hover:text-[#EAB308] active:scale-95 disabled:opacity-50 sm:text-sm"
                >
                  <RefreshCw
                    size={16}
                    className={loading ? "animate-spin" : ""}
                  />
                  <span>Refresh</span>
                </button>

                <button
                  type="button"
                  onClick={() => dispatch(openCreateMechanicPopup())}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#EAB308]/60 bg-[#EAB308] px-5 py-2.5 text-xs font-extrabold text-[#141413] shadow-[0_10px_24px_rgba(7,36,34,0.28)] transition hover:-translate-y-0.5 hover:bg-[#FACC15] active:scale-95 sm:text-sm"
                >
                  <Plus size={18} strokeWidth={2.5} />
                  <span>Add New Mechanic</span>
                </button>
              </div>
            </div>

            <div className="fx-admin-shimmer h-[3px]" />
          </div>

          {/* ================= STATISTICS ================= */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {/* Total Mechanics */}
            <div
              style={{ animationDelay: "0.05s" }}
              className="fx-admin-up relative overflow-hidden rounded-[22px] border border-[#E2DFD7] bg-white p-5 shadow-[0_8px_24px_rgba(13,59,56,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0D3B38]/40 hover:shadow-[0_16px_36px_rgba(13,59,56,0.12)]"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#072422] via-[#0D3B38] to-[#134E4A]" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#71717A]">
                    Total Mechanics
                  </p>
                  <h2 className="mt-1.5 text-3xl font-extrabold text-[#141413]">
                    {mechanics.length}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#71717A]">
                    Registered mechanics
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EAB308]/35 bg-[#0D3B38] text-[#EAB308]">
                  <Users size={24} />
                </div>
              </div>
            </div>

            {/* Approved Mechanics */}
            <div
              style={{ animationDelay: "0.1s" }}
              className="fx-admin-up relative overflow-hidden rounded-[22px] border border-[#E2DFD7] bg-white p-5 shadow-[0_8px_24px_rgba(13,59,56,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-[0_16px_36px_rgba(16,185,129,0.10)]"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-600 to-teal-500" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#71717A]">
                    Approved Mechanics
                  </p>
                  <h2 className="mt-1.5 text-3xl font-extrabold text-[#141413]">
                    {approvedCount}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#71717A]">
                    Verified service providers
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <ShieldCheck size={24} />
                </div>
              </div>
            </div>

            {/* Pending Approval */}
            <div
              style={{ animationDelay: "0.15s" }}
              className="fx-admin-up relative overflow-hidden rounded-[22px] border border-[#E2DFD7] bg-white p-5 shadow-[0_8px_24px_rgba(13,59,56,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-[0_16px_36px_rgba(234,179,8,0.12)]"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#D97706] via-[#EAB308] to-[#FACC15]" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#71717A]">
                    Pending Approval
                  </p>
                  <h2 className="mt-1.5 text-3xl font-extrabold text-[#141413]">
                    {pendingCount}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#71717A]">
                    Awaiting verification
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-[#D97706]">
                  <Clock size={24} />
                </div>
              </div>
            </div>

            {/* Available Services */}
            <div
              style={{ animationDelay: "0.2s" }}
              className="fx-admin-up relative overflow-hidden rounded-[22px] border border-[#E2DFD7] bg-white p-5 shadow-[0_8px_24px_rgba(13,59,56,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0D3B38]/40 hover:shadow-[0_16px_36px_rgba(13,59,56,0.12)]"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#134E4A] to-[#EAB308]" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#71717A]">
                    Available Services
                  </p>
                  <h2 className="mt-1.5 text-3xl font-extrabold text-[#141413]">
                    {uniqueServicesCount}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#71717A]">
                    Unique repair categories
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#0D3B38]/15 bg-[#F1F6F4] text-[#0D3B38]">
                  <Wrench size={24} />
                </div>
              </div>
            </div>
          </div>

          {/* ================= SEARCH & FILTER SECTION ================= */}
          <div className="space-y-3 rounded-[22px] border border-[#E2DFD7] bg-white p-4 shadow-[0_8px_24px_rgba(13,59,56,0.05)] md:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* Search */}
              <div className="flex w-full items-center gap-3 rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3.5 transition-all focus-within:border-[#0D3B38] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#0D3B38]/10">
                <Search size={19} className="shrink-0 text-[#0D3B38]" />

                <input
                  type="text"
                  className="w-full bg-transparent py-2.5 text-sm font-medium text-[#141413] outline-none placeholder:text-[#71717A]"
                  placeholder="Search by mechanic name, email, phone, shop name, or service..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setSearch("");
                  }}
                />

                {search && (
                  <button
                    type="button"
                    className="shrink-0 rounded-lg border border-[#0D3B38]/20 bg-[#F1F6F4] px-2.5 py-1 text-xs font-extrabold text-[#0D3B38] transition hover:bg-[#0D3B38] hover:text-[#EAB308]"
                    onClick={() => setSearch("")}
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Refresh */}
              <button
                type="button"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#0D3B38]/25 bg-[#F1F6F4] px-4 py-2.5 text-sm font-extrabold text-[#0D3B38] transition hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308] disabled:opacity-50"
                onClick={() => dispatch(GetAllMechanicsThunk())}
                disabled={loading}
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                <span>Refresh</span>
              </button>
            </div>

            {/* Quick Status Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 px-0.5">
              <span className="mr-1 text-[11px] font-extrabold uppercase tracking-wider text-[#71717A]">
                Filter:
              </span>
              {statusFilters.map((item) => {
                const isSelected = statusFilter === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setStatusFilter(item.value)}
                    className={`rounded-full px-3.5 py-1 text-xs font-extrabold transition-all ${
                      isSelected
                        ? "border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] text-white shadow-[0_4px_12px_rgba(13,59,56,0.22)]"
                        : "border border-[#E2DFD7] bg-[#FAF9F6] text-[#52525B] hover:border-[#0D3B38]/35 hover:bg-[#F1F6F4] hover:text-[#0D3B38]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ================= MECHANICS SECTION ================= */}
          <div>
            {/* Section Header */}
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-[#141413]">
                  Registered Mechanics
                </h2>

                <p className="mt-0.5 text-xs font-medium text-[#71717A] sm:text-sm">
                  View, edit, approve, and manage mechanic profiles
                </p>
              </div>

              <span className="w-fit rounded-xl border border-[#0D3B38]/20 bg-[#F1F6F4] px-3.5 py-1.5 text-xs font-extrabold text-[#0D3B38]">
                {filteredMechanics.length}{" "}
                {filteredMechanics.length === 1 ? "Result" : "Results"}
              </span>
            </div>

            {/* Loading */}
            {loading ? (
              <div className="rounded-[24px] border border-[#E2DFD7] bg-white py-20 text-center shadow-[0_8px_24px_rgba(13,59,56,0.05)]">
                <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center">
                  <span className="absolute inset-0 animate-spin rounded-full border-2 border-dashed border-[#0D3B38]/40" />
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                    <Wrench size={20} />
                  </div>
                </div>
                <p className="text-sm font-extrabold text-[#141413]">
                  Loading mechanics...
                </p>
                <p className="mt-1 text-xs font-medium text-[#71717A]">
                  Fetching registered service providers
                </p>
              </div>
            ) : filteredMechanics.length > 0 ? (
              /* Mechanics Grid */
              <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
                {filteredMechanics.map((mechanic) => (
                  <MechanicCard key={mechanic._id} mechanic={mechanic} />
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="rounded-[24px] border border-[#E2DFD7] bg-white p-10 text-center shadow-[0_8px_24px_rgba(13,59,56,0.05)] md:p-16">
                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[26px] border border-[#EAB308]/35 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] text-[#EAB308] shadow-[0_12px_28px_rgba(13,59,56,0.20)]">
                  <Wrench size={36} />
                </div>

                <h3 className="text-xl font-extrabold text-[#141413]">
                  No Mechanics Found
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-6 text-[#71717A]">
                  {search || statusFilter !== "all"
                    ? "No mechanics match your current search or filter criteria. Try adjusting them."
                    : "There are currently no registered mechanics in your system."}
                </p>

                {!search && statusFilter === "all" ? (
                  <button
                    type="button"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(13,59,56,0.25)] transition hover:-translate-y-0.5"
                    onClick={() => dispatch(openCreateMechanicPopup())}
                  >
                    <Plus size={18} className="text-[#EAB308]" />
                    <span>Add First Mechanic</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#0D3B38]/25 bg-[#F1F6F4] px-5 py-2.5 text-sm font-extrabold text-[#0D3B38] transition hover:bg-[#0D3B38] hover:text-[#EAB308]"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("all");
                    }}
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <footer className="flex flex-col items-center justify-between gap-2 border-t border-[#E2DFD7] py-5 text-xs font-medium text-[#71717A] sm:flex-row">
            <p className="flex items-center gap-1.5">
              <Sparkles size={13} className="text-[#D97706]" />©{" "}
              {new Date().getFullYear()} FixNear Admin Panel. All rights
              reserved.
            </p>
            <p className="text-[11px] font-semibold text-[#71717A]">
              Unified Mechanic Directory & Verification
            </p>
          </footer>
        </div>
      </div>
    </>
  );
};
