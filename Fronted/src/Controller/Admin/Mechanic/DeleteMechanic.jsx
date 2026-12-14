import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";

import { closeDeleteMechanicPopup } from "../../../Store/Admin/MechanicManagement/MechanicManagementSlice";
import { DeleteMechanicThunk } from "../../../Store/Admin/MechanicManagement/MechanicManagementApi";

import {
  X,
  Trash2,
  AlertTriangle,
  Store,
  Loader2,
  ShieldAlert,
  UserRound,
} from "lucide-react";

export const DeleteMechanic = () => {
  const dispatch = useDispatch();

  const { selectedMechanic, actionLoading } = useSelector(
    (state) => state.mechanicManagementReducer,
  );

  // Escape key closes modal when not deleting
  useEffect(() => {
    if (!selectedMechanic) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !actionLoading) {
        dispatch(closeDeleteMechanicPopup());
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedMechanic, actionLoading, dispatch]);

  if (!selectedMechanic) return null;

  const handleClose = () => {
    if (actionLoading) return;
    dispatch(closeDeleteMechanicPopup());
  };

  const handleDelete = async () => {
    try {
      const response = await dispatch(
        DeleteMechanicThunk(selectedMechanic._id),
      ).unwrap();

      toast.success(response.message || "Mechanic deleted successfully!");

      dispatch(closeDeleteMechanicPopup());
    } catch (error) {
      toast.error(error?.message || "Failed to delete mechanic!");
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
        @keyframes fxWarnPulse {
          0%, 100% { transform: scale(1); }
          50%      { transform: scale(1.05); }
        }

        .fx-modal-card {
          animation: fxModalPopIn 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .fx-danger-shimmer {
          background: linear-gradient(90deg, #DC2626, #F87171, #FEE2E2, #F87171, #DC2626);
          background-size: 200% 100%;
          animation: fxDangerShimmer 3.5s linear infinite;
        }
        .fx-warn-pulse {
          animation: fxWarnPulse 2.4s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          [class*="fx-"] { animation: none !important; }
        }
      `}</style>

      <div
        style={{ fontFamily: "'DM Sans', sans-serif" }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B1B3A]/55 p-4 backdrop-blur-xs"
      >
        {/* Popup */}
        <div className="fx-modal-card relative w-full max-w-md overflow-hidden rounded-[26px] border border-rose-100 bg-white shadow-[0_28px_80px_-12px_rgba(11,27,58,0.45)]">
          {/* Header */}
          <div className="border-b border-[#E4ECFA] bg-gradient-to-r from-[#FFF5F5] to-white px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 shadow-2xs">
                  <Trash2 size={20} />
                </div>

                <div>
                  <h2 className="fx-modal-display text-lg font-extrabold tracking-tight text-[#0B1B3A]">
                    Delete Mechanic
                  </h2>
                  <p className="text-xs font-semibold text-rose-600">
                    Permanent action · Cannot be undone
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

          {/* Content */}
          <div className="px-6 py-6">
            {/* Warning Icon */}
            <div className="fx-warn-pulse mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-[22px] border border-rose-200/80 bg-gradient-to-br from-rose-50 to-red-100/70 text-rose-600 shadow-[0_10px_24px_rgba(225,29,72,0.14)]">
              <AlertTriangle size={30} />
            </div>

            <h3 className="fx-modal-display text-center text-xl font-extrabold text-[#0B1B3A]">
              Are you absolutely sure?
            </h3>

            <p className="mt-1.5 text-center text-xs font-medium leading-5 text-[#506386] sm:text-sm">
              You are about to permanently remove this mechanic from{" "}
              <span className="font-bold text-[#0B1B3A]">FixNear</span>.
            </p>

            {/* Mechanic Details */}
            <div className="mt-5 rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-50/70 to-[#FFF9F9] p-4">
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

              <div className="mt-3.5 flex items-start gap-2.5 border-t border-rose-200/70 pt-3">
                <ShieldAlert
                  size={16}
                  className="mt-0.5 shrink-0 text-rose-600"
                />

                <p className="text-xs font-medium leading-5 text-rose-700">
                  Deleting this mechanic may also remove associated shop and
                  address records depending on backend cascade rules.
                </p>
              </div>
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
              type="button"
              onClick={handleDelete}
              disabled={actionLoading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(225,29,72,0.28)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(225,29,72,0.38)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {actionLoading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 size={17} />
                  <span>Delete Mechanic</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
