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
      style={{ fontFamily: "'Sora', sans-serif" }}
      className="group relative overflow-hidden rounded-[24px] border border-[#E2DFD7] bg-white shadow-[0_8px_24px_rgba(13,59,56,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#0D3B38]/40 hover:shadow-[0_18px_40px_rgba(13,59,56,0.14)]"
    >
      {/* Top Status Gradient */}
      <div
        className={`h-1.5 bg-gradient-to-r ${
          isApproved
            ? "from-[#072422] via-[#0D3B38] to-[#EAB308]"
            : "from-amber-400 via-[#EAB308] to-orange-500"
        }`}
      />

      <div className="p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            {/* Profile */}
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#EAB308]/40 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] text-[#EAB308] ring-4 ring-[#F1F6F4]">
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
              <h2 className="truncate text-base font-extrabold text-[#141413] sm:text-lg">
                {user.name || "Unknown Mechanic"}
              </h2>

              <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-extrabold text-[#0D3B38] sm:text-sm">
                <Store size={13} className="shrink-0 text-[#D97706]" />
                <span className="truncate">
                  {mechanic.shopName || "Mechanic Shop"}
                </span>
              </p>

              {(mechanic.rating > 0 || mechanic.experience !== undefined) && (
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {mechanic.rating > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#EAB308]/35 bg-amber-50 px-2 py-0.5 text-[11px] font-extrabold text-[#92400E]">
                      <Star
                        size={11}
                        className="text-[#EAB308]"
                        fill="currentColor"
                      />
                      {mechanic.rating}
                    </span>
                  )}
                  {mechanic.experience !== undefined && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#0D3B38]/15 bg-[#F1F6F4] px-2 py-0.5 text-[11px] font-extrabold text-[#0D3B38]">
                      <BriefcaseBusiness size={11} className="text-[#0D3B38]" />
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
                : "border-amber-200/90 bg-amber-50 text-[#92400E]"
            }`}
          >
            {isApproved ? (
              <ShieldCheck size={13} />
            ) : (
              <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
            )}

            {isApproved ? "Approved" : "Pending"}
          </span>
        </div>

        {/* Details */}
        <div className="my-4 h-px bg-[#E2DFD7]" />

        <div className="space-y-2.5">
          {/* Email */}
          <div className="flex items-center gap-3 rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-2 text-sm transition-colors hover:border-[#0D3B38]/35 hover:bg-white">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0D3B38] text-[#EAB308]">
              <Mail size={15} />
            </div>

            <span className="truncate text-xs font-semibold text-[#3F3F46] sm:text-sm">
              {user.email || "Email not available"}
            </span>
          </div>

          {/* Phone */}
          <div className="flex items-center gap-3 rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-2 text-sm transition-colors hover:border-[#0D3B38]/35 hover:bg-white">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-[#D97706]">
              <Phone size={15} />
            </div>

            <span className="text-xs font-semibold text-[#3F3F46] sm:text-sm">
              {user.phone || "Phone not available"}
            </span>
          </div>

          {/* Address */}
          <div className="flex items-start gap-3 rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-2 text-sm transition-colors hover:border-[#0D3B38]/35 hover:bg-white">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0D3B38] text-[#EAB308]">
              <MapPin size={15} />
            </div>

            <span className="line-clamp-2 pt-1 text-xs font-semibold leading-5 text-[#3F3F46] sm:text-sm">
              {address.addressLine ||
                address.fullAddress ||
                address.address ||
                address.city ||
                "Address not available"}
            </span>
          </div>
        </div>

        {/* Services */}
        <div className="mt-4 rounded-2xl border border-[#E2DFD7] bg-[#FAF9F6] p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wrench size={15} className="text-[#0D3B38]" />

              <span className="text-xs font-extrabold uppercase tracking-wider text-[#141413]">
                Services
              </span>
            </div>

            <span className="rounded-full border border-[#0D3B38]/20 bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#0D3B38]">
              {mechanic.services?.length || 0}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {mechanic.services?.length > 0 ? (
              mechanic.services.slice(0, 3).map((service, index) => (
                <span
                  key={index}
                  className="rounded-lg border border-[#0D3B38]/20 bg-[#F1F6F4] px-2.5 py-1 text-xs font-extrabold text-[#0D3B38]"
                >
                  {service}
                </span>
              ))
            ) : (
              <span className="text-xs font-medium text-[#71717A]">
                No services listed
              </span>
            )}

            {mechanic.services?.length > 3 && (
              <span className="rounded-lg border border-[#E2DFD7] bg-white px-2.5 py-1 text-xs font-bold text-[#52525B]">
                +{mechanic.services.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* Status Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${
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
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${
              isAvailable
                ? "border-[#0D3B38]/20 bg-[#F1F6F4] text-[#0D3B38]"
                : "border-[#E2DFD7] bg-[#FAF9F6] text-[#71717A]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isAvailable ? "bg-[#0D3B38]" : "bg-[#A1A1AA]"
              }`}
            />
            {isAvailable ? "Available" : "Unavailable"}
          </span>
        </div>

        {/* Actions */}
        <div className="my-4 h-px bg-[#E2DFD7]" />

        <div className="flex gap-2.5">
          {/* Edit */}
          <button
            type="button"
            onClick={() => dispatch(openEditMechanicPopup(mechanic))}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#0D3B38]/25 bg-[#F1F6F4] px-3 py-2.5 text-sm font-extrabold text-[#0D3B38] transition-all hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308] active:scale-[0.98]"
          >
            <Pencil size={15} />
            Edit
          </button>

          {/* Delete */}
          <button
            type="button"
            onClick={() => dispatch(openDeleteMechanicPopup(mechanic))}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200/80 bg-rose-50 px-3 py-2.5 text-sm font-extrabold text-rose-600 transition-all hover:border-rose-500 hover:bg-rose-600 hover:text-white active:scale-[0.98]"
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
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-3 py-2.5 text-sm font-extrabold text-white shadow-[0_6px_16px_rgba(13,59,56,0.22)] transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(13,59,56,0.32)] active:scale-[0.98]"
            >
              <CheckCircle size={15} className="text-[#EAB308]" />
              Approve
            </button>

            <button
              type="button"
              onClick={() => dispatch(openRejectMechanicPopup(mechanic))}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2.5 text-sm font-extrabold text-rose-600 transition-all hover:bg-rose-50 active:scale-[0.98]"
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
