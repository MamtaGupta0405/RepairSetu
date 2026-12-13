import React, { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  LogOut,
  LogIn,
  Sparkles,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Wrench,
  UserRound,
} from "lucide-react";
import { LogoutThunk } from "../../Store/User/userApi";
import { ProfileSlide } from "./ProfileSlide";
import toast from "react-hot-toast";

export const Auth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, isAuthorized, loading } = useSelector(
    (state) => state.userReducer,
  );

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await dispatch(LogoutThunk()).unwrap();
      toast.success("Logged out successfully!");
      setIsOpen(false);
      navigate("/login");
    } catch (error) {
      toast.error(error?.message || "Logout failed");
    }
  };

  // =====================================
  // UNAUTHENTICATED BUTTONS
  // =====================================
  if (!isAuthorized || !user) {
    return (
      <>
        <style>{`
          @keyframes authBtnShine {
            0% { transform: translateX(-140%) skewX(-18deg); }
            55%, 100% { transform: translateX(260%) skewX(-18deg); }
          }

          .auth-shine::before {
            content: "";
            position: absolute;
            top: 0;
            left: 0;
            width: 45%;
            height: 100%;
            background: linear-gradient(
              90deg,
              transparent,
              rgba(255, 255, 255, 0.44),
              transparent
            );
            animation: authBtnShine 3s infinite;
          }
        `}</style>

        <div
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          className="flex items-center gap-2 sm:gap-2.5"
        >
          <Link
            to="/login"
            className="group inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-700 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-600 active:scale-95 sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <LogIn
              size={15}
              className="text-blue-600 transition-transform duration-200 group-hover:translate-x-0.5"
            />
            <span>Login</span>
          </Link>

          <Link
            to="/register"
            className="auth-shine group relative inline-flex items-center gap-1.5 overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(37,99,235,0.26)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(37,99,235,0.38)] active:scale-95 sm:px-4.5 sm:py-2.5 sm:text-sm"
          >
            <Sparkles size={14} />
            <span>Get Started</span>
            <ArrowRight
              size={14}
              className="hidden transition-transform duration-200 group-hover:translate-x-0.5 sm:inline"
            />
          </Link>
        </div>
      </>
    );
  }

  const roleMeta = {
    admin: {
      label: "Administrator",
      badge: "border-indigo-200/90 bg-indigo-50 text-indigo-700",
      icon: ShieldCheck,
    },
    mechanic: {
      label: "Mechanic",
      badge: "border-sky-200/90 bg-sky-50 text-sky-700",
      icon: Wrench,
    },
    user: {
      label: "Customer",
      badge: "border-blue-200/90 bg-blue-50 text-blue-700",
      icon: UserRound,
    },
  };

  const currentRole = roleMeta[user.role] || roleMeta.user;
  const RoleIcon = currentRole.icon;

  // =====================================
  // AUTHENTICATED PROFILE TRIGGER & DROPDOWN
  // =====================================
  return (
    <>
      <style>{`
        @keyframes authMenuReveal {
          0% {
            opacity: 0;
            transform: translateY(-10px) scale(0.96);
          }
          70% {
            opacity: 1;
            transform: translateY(2px) scale(1.004);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .auth-menu-reveal {
          transform-origin: top right;
          animation: authMenuReveal 0.26s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <div
        ref={dropdownRef}
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="relative"
      >
        {/* PROFILE TRIGGER PILL */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label="Open account menu"
          className={`group flex items-center gap-2.5 rounded-full border p-1 pr-3 transition-all duration-200 active:scale-95 ${
            isOpen
              ? "border-blue-400 bg-blue-50/70 ring-4 ring-blue-500/10"
              : "border-slate-200/90 bg-white shadow-2xs hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-sm"
          }`}
        >
          {/* AVATAR + LIVE DOT */}
          <div className="relative h-9 w-9 shrink-0">
            {user.profilePhoto ? (
              <img
                src={user.profilePhoto}
                alt="Profile"
                className="h-full w-full rounded-full object-cover ring-2 ring-blue-100 transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-sky-500 text-sm font-extrabold text-white shadow-xs transition-transform duration-300 group-hover:scale-105">
                {user.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            )}

            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          </div>

          {/* USER NAME */}
          <span className="hidden max-w-[115px] truncate text-xs font-extrabold text-slate-800 transition-colors group-hover:text-blue-700 sm:inline sm:text-sm">
            {user.name}
          </span>

          {/* CHEVRON */}
          <ChevronDown
            size={15}
            className={`text-slate-400 transition-all duration-300 group-hover:text-blue-600 ${
              isOpen ? "rotate-180 text-blue-600" : ""
            }`}
          />
        </button>

        {/* DROPDOWN POPOVER */}
        {isOpen && (
          <div className="auth-menu-reveal fixed right-3 top-[74px] z-50 w-[min(310px,calc(100vw-24px))] overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.16)] sm:absolute sm:right-0 sm:top-[calc(100%+12px)] sm:w-76">
            {/* TOP ACCENT STRIPE */}
            <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-500" />

            {/* USER IDENTITY HEADER WITH AVATAR */}
            <div className="border-b border-slate-100 bg-gradient-to-b from-slate-50/90 to-white p-4">
              <div className="flex items-center gap-3.5">
                <div className="relative h-12 w-12 shrink-0">
                  {user.profilePhoto ? (
                    <img
                      src={user.profilePhoto}
                      alt="Profile"
                      className="h-full w-full rounded-2xl object-cover ring-2 ring-blue-100 shadow-xs"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-lg font-extrabold text-white shadow-sm">
                      {user.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                  )}

                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="truncate text-sm font-extrabold text-slate-900">
                    {user.name}
                  </h4>
                  <p className="truncate text-xs font-medium text-slate-500">
                    {user.email}
                  </p>

                  <span
                    className={`mt-1.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${currentRole.badge}`}
                  >
                    <RoleIcon size={10} />
                    {currentRole.label}
                  </span>
                </div>
              </div>
            </div>

            {/* MENU SECTION */}
            <div className="p-2.5">
              <div className="px-2.5 pb-1.5 pt-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Account Menu
              </div>

              <ProfileSlide
                user={user}
                closeDropdown={() => setIsOpen(false)}
              />
            </div>

            {/* FOOTER LOGOUT */}
            <div className="border-t border-slate-100 bg-slate-50/70 p-2.5">
              <button
                type="button"
                onClick={handleLogout}
                disabled={loading}
                className="group flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-extrabold text-rose-600 transition-all duration-200 hover:bg-rose-600 hover:text-white hover:shadow-[0_8px_18px_rgba(225,29,72,0.22)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100/80 text-rose-600 transition-colors group-hover:bg-white/20 group-hover:text-white">
                    {loading ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <LogOut size={15} />
                    )}
                  </span>
                  <span>{loading ? "Logging out..." : "Logout"}</span>
                </span>

                <ArrowRight
                  size={14}
                  className="opacity-60 transition-transform duration-200 group-hover:translate-x-1 group-hover:opacity-100"
                />
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
