import React from "react";
import { useDispatch } from "react-redux";

import {
  openEditMechanicPopup,
  openDeleteMechanicPopup,
  openApproveMechanicPopup,
  openRejectMechanicPopup,
} from "../../../Store/Admin/MechanicManagement/MechanicManagementSlice";

import {
  UserRound,
  Mail,
  Phone,
  Store,
  MapPin,
  Wrench,
  Pencil,
  Trash2,
  CheckCircle,
  XCircle,
  ShieldCheck,
  Star,
  BriefcaseBusiness,
} from "lucide-react";

export const MechanicCard = ({ mechanic }) => {
  const dispatch = useDispatch();

  const user = mechanic.user || {};
  const address = mechanic.address || {};

  const isApproved = mechanic.isApproved;
  const isActive = user.isActive;
  const isAvailable = mechanic.isAvailable;

  return (
    <div
      style={{ fontFamily: "'DM Sans', sans-serif" }}
      className="group relative overflow-hidden rounded-[24px] border border-[#DBEAFE] bg-white shadow-[0_8px_24px_rgba(37,99,235,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-[0_18px_40px_rgba(37,99,235,0.14)]"
    >
      {/* Top Status Gradient */}
      <div
        className={`h-1.5 bg-gradient-to-r ${
          isApproved
            ? "from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9]"
            : "from-amber-400 via-orange-400 to-amber-500"
        }`}
      />

      <div className="p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            {/* Profile */}
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#EAF2FF] to-[#DBEAFE] text-[#2563EB] ring-4 ring-[#F3F8FF]">
              {user.profilePhoto ? (
                <img
                  src={user.profilePhoto}
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={26} />
              )}
            </div>

            {/* Name & Shop */}
            <div className="min-w-0">
              <h2 className="fx-admin-display truncate text-base font-extrabold text-[#0B1B3A] sm:text-lg">
                {user.name || "Unknown Mechanic"}
              </h2>

              <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-bold text-[#2563EB] sm:text-sm">
                <Store size={13} className="shrink-0" />
                <span className="truncate">
                  {mechanic.shopName || "Mechanic Shop"}
                </span>
              </p>

              {(mechanic.rating > 0 || mechanic.experience !== undefined) && (
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {mechanic.rating > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
                      <Star
                        size={11}
                        className="text-amber-500"
                        fill="currentColor"
                      />
                      {mechanic.rating}
                    </span>
                  )}
                  {mechanic.experience !== undefined && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#F3F8FF] px-2 py-0.5 text-[11px] font-bold text-[#506386]">
                      <BriefcaseBusiness size={11} className="text-[#2563EB]" />
                      {mechanic.experience} yrs
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Approval Badge */}
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${
              isApproved
                ? "border-emerald-200/90 bg-emerald-50 text-emerald-700"
                : "border-amber-200/90 bg-amber-50 text-amber-700"
            }`}
          >
            {isApproved ? (
              <ShieldCheck size={13} />
            ) : (
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            )}

            {isApproved ? "Approved" : "Pending"}
          </span>
        </div>

        {/* Details */}
        <div className="my-4 h-px bg-[#E4ECFA]" />

        <div className="space-y-2.5">
          {/* Email */}
          <div className="flex items-center gap-3 rounded-xl border border-[#E4ECFA] bg-[#FAFBFD] px-3 py-2 text-sm transition-colors hover:border-[#BFDBFE] hover:bg-white">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#2563EB]">
              <Mail size={15} />
            </div>

            <span className="truncate text-xs font-semibold text-[#506386] sm:text-sm">
              {user.email || "Email not available"}
            </span>
          </div>

          {/* Phone */}
          <div className="flex items-center gap-3 rounded-xl border border-[#E4ECFA] bg-[#FAFBFD] px-3 py-2 text-sm transition-colors hover:border-[#BFDBFE] hover:bg-white">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[#0284C7]">
              <Phone size={15} />
            </div>

            <span className="text-xs font-semibold text-[#506386] sm:text-sm">
              {user.phone || "Phone not available"}
            </span>
          </div>

          {/* Address */}
          <div className="flex items-start gap-3 rounded-xl border border-[#E4ECFA] bg-[#FAFBFD] px-3 py-2 text-sm transition-colors hover:border-[#BFDBFE] hover:bg-white">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#2563EB]">
              <MapPin size={15} />
            </div>

            <span className="line-clamp-2 pt-1 text-xs font-semibold leading-5 text-[#506386] sm:text-sm">
              {address.addressLine ||
                address.fullAddress ||
                address.address ||
                address.city ||
                "Address not available"}
            </span>
          </div>
        </div>

        {/* Services */}
        <div className="mt-4 rounded-2xl border border-[#E4ECFA] bg-[#F8FAFF] p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wrench size={15} className="text-[#2563EB]" />

              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                Services
              </span>
            </div>

            <span className="rounded-full border border-[#BFDBFE] bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#1D4ED8]">
              {mechanic.services?.length || 0}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {mechanic.services?.length > 0 ? (
              mechanic.services.slice(0, 3).map((service, index) => (
                <span
                  key={index}
                  className="rounded-lg border border-[#BFDBFE] bg-[#EAF2FF] px-2.5 py-1 text-xs font-bold text-[#1D4ED8]"
                >
                  {service}
                </span>
              ))
            ) : (
              <span className="text-xs font-medium text-[#8A98B3]">
                No services listed
              </span>
            )}

            {mechanic.services?.length > 3 && (
              <span className="rounded-lg border border-[#DBEAFE] bg-white px-2.5 py-1 text-xs font-bold text-[#506386]">
                +{mechanic.services.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* Status Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
              isActive
                ? "border-emerald-200/80 bg-emerald-50 text-emerald-700"
                : "border-rose-200/80 bg-rose-50 text-rose-700"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isActive ? "bg-emerald-500" : "bg-rose-500"
              }`}
            />
            {isActive ? "Active Account" : "Blocked Account"}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
              isAvailable
                ? "border-[#BFDBFE] bg-[#EAF2FF] text-[#1D4ED8]"
                : "border-slate-200 bg-slate-100 text-slate-600"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isAvailable ? "bg-[#2563EB]" : "bg-slate-400"
              }`}
            />
            {isAvailable ? "Available" : "Unavailable"}
          </span>
        </div>

        {/* Actions */}
        <div className="my-4 h-px bg-[#E4ECFA]" />

        <div className="flex gap-2.5">
          {/* Edit */}
          <button
            type="button"
            onClick={() => dispatch(openEditMechanicPopup(mechanic))}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#BFDBFE] bg-[#EAF2FF] px-3 py-2.5 text-sm font-bold text-[#1D4ED8] transition-all hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white active:scale-[0.98]"
          >
            <Pencil size={15} />
            Edit
          </button>

          {/* Delete */}
          <button
            type="button"
            onClick={() => dispatch(openDeleteMechanicPopup(mechanic))}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200/80 bg-rose-50 px-3 py-2.5 text-sm font-bold text-rose-600 transition-all hover:border-rose-500 hover:bg-rose-600 hover:text-white active:scale-[0.98]"
          >
            <Trash2 size={15} />
            Delete
          </button>
        </div>

        {/* Approve / Reject */}
        {!isApproved && (
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => dispatch(openApproveMechanicPopup(mechanic))}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-2.5 text-sm font-bold text-white shadow-[0_6px_16px_rgba(16,185,129,0.25)] transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(16,185,129,0.34)] active:scale-[0.98]"
            >
              <CheckCircle size={15} />
              Approve
            </button>

            <button
              type="button"
              onClick={() => dispatch(openRejectMechanicPopup(mechanic))}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2.5 text-sm font-bold text-rose-600 transition-all hover:bg-rose-50 active:scale-[0.98]"
            >
              <XCircle size={15} />
              Reject
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
