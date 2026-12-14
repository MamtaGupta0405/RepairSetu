import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";

import { closeRejectMechanicPopup } from "../../../Store/Admin/MechanicManagement/MechanicManagementSlice";
import { RejectMechanicThunk } from "../../../Store/Admin/MechanicManagement/MechanicManagementApi";

import {
  X,
  XCircle,
  Store,
  UserRound,
  AlertTriangle,
  Loader2,
  FileWarning,
} from "lucide-react";

const quickReasons = [
  "Incomplete shop documents",
  "Invalid workshop address",
  "Unverified contact details",
  "Service area not supported",
];

export const RejectMechanics = () => {
  const dispatch = useDispatch();

  const { selectedMechanic, actionLoading } = useSelector(
    (state) => state.mechanicManagementReducer,
  );

  const [reason, setReason] = useState("");

  // Escape key closes modal when not submitting
  useEffect(() => {
    if (!selectedMechanic) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !actionLoading) {
        dispatch(closeRejectMechanicPopup());
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedMechanic, actionLoading, dispatch]);

  if (!selectedMechanic) return null;

  const handleClose = () => {
    if (actionLoading) return;
    setReason("");
    dispatch(closeRejectMechanicPopup());
  };

  const handleReject = async (e) => {
    e.preventDefault();

    try {
      const response = await dispatch(
        RejectMechanicThunk({
          mechanicId: selectedMechanic._id,
          reason: reason.trim(),
        }),
      ).unwrap();

      toast.success(response?.message || "Mechanic application rejected!");
      setReason("");
      dispatch(closeRejectMechanicPopup());
    } catch (error) {
      toast.error(error?.message || "Failed to reject mechanic!");
    }
  };

  const shopName = selectedMechanic.shopName || "Unknown Shop";
  const mechanicName = selectedMechanic.user?.name || "Unknown Mechanic";
  const mechanicPhone = selectedMechanic.user?.phone;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

        .fx-modal-display { font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; }

        @keyframes fxModalPopIn {
          0%   { opacity: 0; transform: translateY(18px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fxDangerShimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        .fx-modal-card {
          animation: fxModalPopIn 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .fx-danger-shimmer {
          background: linear-gradient(90deg, #DC2626, #F97316, #FEE2E2, #F97316, #DC2626);
          background-size: 200% 100%;
          animation: fxDangerShimmer 3.5s linear infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          [class*="fx-"] { animation: none !important; }
        }
      `}</style>

      <div
        style={{ fontFamily: "'DM Sans', sans-serif" }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B1B3A]/55 p-4 backdrop-blur-xs"
      >
        <div className="fx-modal-card relative w-full max-w-md overflow-hidden rounded-[26px] border border-rose-100 bg-white shadow-[0_28px_80px_-12px_rgba(11,27,58,0.45)]">
          {/* Header */}
          <div className="border-b border-[#E4ECFA] bg-gradient-to-r from-[#FFF5F5] to-white px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 shadow-2xs">
                  <XCircle size={22} />
                </div>

                <div>
                  <h2 className="fx-modal-display text-lg font-extrabold tracking-tight text-[#0B1B3A]">
                    Reject Mechanic
                  </h2>
                  <p className="text-xs font-semibold text-rose-600">
                    Decline partner verification request
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={actionLoading}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4ECFA] bg-white text-[#6B7C99] transition hover:rotate-90 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>
          </div>

          <div className="fx-danger-shimmer h-[3px]" />

          {/* Form Content */}
          <form onSubmit={handleReject}>
            <div className="space-y-5 px-6 py-6">
              {/* Mechanic Details Preview */}
              <div className="rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-50/70 to-[#FFF9F9] p-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-rose-100 bg-white text-rose-600 shadow-2xs">
                    <Store size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="fx-modal-display truncate text-sm font-extrabold text-[#0B1B3A] sm:text-base">
                      {shopName}
                    </p>

                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#506386]">
                      <span className="inline-flex items-center gap-1 truncate">
                        <UserRound size={12} className="text-rose-500" />
                        {mechanicName}
                      </span>
                      {mechanicPhone && (
                        <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-[#0B1B3A] shadow-2xs">
                          {mechanicPhone}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Reason Chips */}
              <div>
                <label className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#506386]">
                  <FileWarning size={14} className="text-rose-500" />
                  <span>Quick Rejection Reason</span>
                </label>

                <div className="flex flex-wrap gap-1.5">
                  {quickReasons.map((item) => {
                    const isSelected = reason === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setReason(item)}
                        className={`rounded-full border px-3 py-1 text-xs font-bold transition-all ${
                          isSelected
                            ? "border-rose-500 bg-rose-600 text-white shadow-2xs"
                            : "border-[#E4ECFA] bg-[#F8FAFF] text-[#506386] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Reason Textarea */}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#506386]">
                  Rejection Note{" "}
                  <span className="font-medium text-[#8A98B3]">(Optional)</span>
                </label>

                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Write a clear reason for rejecting this application..."
                  className="w-full resize-none rounded-xl border-2 border-transparent bg-[#EEF4FF] px-3.5 py-2.5 text-sm font-medium text-[#0B1B3A] outline-none transition-all placeholder:text-[#8A98B3] focus:border-rose-500 focus:bg-white focus:shadow-[0_0_0_4px_rgba(225,29,72,0.10)]"
                />
              </div>

              {/* Info Notice */}
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3">
                <AlertTriangle
                  size={16}
                  className="mt-0.5 shrink-0 text-amber-600"
                />
                <p className="text-xs font-medium leading-5 text-amber-800">
                  Rejecting this request will mark the mechanic profile as
                  unapproved and restrict them from accepting customer bookings.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 border-t border-[#E4ECFA] bg-[#F8FAFF] px-6 py-4">
              <button
                type="button"
                onClick={handleClose}
                disabled={actionLoading}
                className="flex-1 rounded-xl border border-[#DBEAFE] bg-white px-4 py-2.5 text-sm font-bold text-[#506386] transition hover:bg-[#EAF2FF] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(225,29,72,0.28)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(225,29,72,0.38)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    <span>Rejecting...</span>
                  </>
                ) : (
                  <>
                    <XCircle size={17} />
                    <span>Reject Mechanic</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};
