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
          @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

          @keyframes authBtnShine {
            0% { transform: translateX(-140%) skewX(-18deg); }
            55%, 100% { transform: translateX(260%) skewX(-18deg); }
          }

          /* Luxury Pill CTA (Forest Teal -> Metallic Gold Sweep + Shimmer) */
          .auth-luxury-btn {
            position: relative;
            overflow: hidden;
            background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
            border: 1.5px solid rgba(234, 179, 8, 0.55);
            color: #FFFFFF;
            transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                        box-shadow 0.32s ease,
                        color 0.3s ease;
          }

          .auth-luxury-btn::before {
            content: "";
            position: absolute;
            inset: 0;
            background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
            transform: translateX(-101%);
            transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
            z-index: 0;
          }

          .auth-luxury-btn:hover::before {
            transform: translateX(0);
          }

          .auth-luxury-btn:hover {
            color: #141413;
            box-shadow: 0 12px 24px -6px rgba(217, 119, 6, 0.45);
          }

          .auth-luxury-btn::after {
            content: "";
            position: absolute;
            top: 0;
            left: 0;
            width: 45%;
            height: 100%;
            background: linear-gradient(
              90deg,
              transparent,
              rgba(255, 255, 255, 0.36),
              transparent
            );
            animation: authBtnShine 3s infinite;
            z-index: 1;
            pointer-events: none;
          }

          .auth-luxury-btn > * {
            position: relative;
            z-index: 2;
          }
        `}</style>

        <div
          style={{ fontFamily: "'Sora', sans-serif" }}
          className="flex items-center gap-2 sm:gap-2.5"
        >
          <Link
            to="/login"
            className="group inline-flex items-center gap-1.5 rounded-full border border-[#0D3B38]/20 bg-white px-4 py-2 text-xs font-extrabold text-[#0D3B38] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#FAF9F6] active:scale-95 sm:px-4.5 sm:py-2.5 sm:text-sm"
          >
            <LogIn
              size={15}
              className="text-[#D97706] transition-transform duration-200 group-hover:translate-x-0.5"
            />
            <span>Login</span>
          </Link>

          <Link
            to="/register"
            className="auth-luxury-btn group inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold shadow-[0_10px_22px_-6px_rgba(13,59,56,0.36)] hover:-translate-y-0.5 active:scale-95 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            <Sparkles
              size={14}
              className="text-[#EAB308] group-hover:text-[#141413]"
            />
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
      badge: "border-[#EAB308]/55 bg-[#0D3B38] text-[#FEF08A]",
      icon: ShieldCheck,
    },
    mechanic: {
      label: "Mechanic",
      badge: "border-[#EAB308]/50 bg-[#FEFCE8] text-[#B45309]",
      icon: Wrench,
    },
    user: {
      label: "Customer",
      badge: "border-[#0D3B38]/20 bg-[#FAF9F6] text-[#0D3B38]",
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
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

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
        style={{ fontFamily: "'Sora', sans-serif" }}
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
              ? "border-[#0D3B38] bg-[#FAF9F6] ring-4 ring-[#EAB308]/25"
              : "border-[#0D3B38]/18 bg-white shadow-2xs hover:-translate-y-0.5 hover:border-[#0D3B38]/40 hover:shadow-sm"
          }`}
        >
          {/* AVATAR + LIVE DOT */}
          <div className="relative h-9 w-9 shrink-0">
            {user.profilePhoto ? (
              <img
                src={user.profilePhoto}
                alt="Profile"
                className="h-full w-full rounded-full object-cover ring-2 ring-[#EAB308]/60 transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full border border-[#EAB308]/50 bg-[#0D3B38] text-sm font-extrabold text-[#FEF08A] shadow-xs transition-transform duration-300 group-hover:scale-105">
                {user.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            )}

            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#10B981]" />
          </div>

          {/* USER NAME */}
          <span className="hidden max-w-[115px] truncate text-xs font-extrabold text-[#141413] transition-colors group-hover:text-[#0D3B38] sm:inline sm:text-sm">
            {user.name}
          </span>

          {/* CHEVRON */}
          <ChevronDown
            size={15}
            className={`text-[#71717A] transition-all duration-300 group-hover:text-[#0D3B38] ${
              isOpen ? "rotate-180 text-[#0D3B38]" : ""
            }`}
          />
        </button>

        {/* DROPDOWN POPOVER */}
        {isOpen && (
          <div className="auth-menu-reveal fixed right-3 top-[74px] z-50 w-[min(310px,calc(100vw-24px))] overflow-hidden rounded-[28px] border border-[#0D3B38]/16 bg-white shadow-[0_26px_65px_-14px_rgba(13,59,56,0.22)] sm:absolute sm:right-0 sm:top-[calc(100%+12px)] sm:w-76">
            {/* TOP FOREST TEAL & METALLIC GOLD STRIPE */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#072422] via-[#0D3B38] to-[#EAB308]" />

            {/* USER IDENTITY HEADER WITH AVATAR */}
            <div className="border-b border-[#0D3B38]/10 bg-[#FAF9F6] p-4">
              <div className="flex items-center gap-3.5">
                <div className="relative h-12 w-12 shrink-0">
                  {user.profilePhoto ? (
                    <img
                      src={user.profilePhoto}
                      alt="Profile"
                      className="h-full w-full rounded-2xl object-cover ring-2 ring-[#EAB308]/65 shadow-xs"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-2xl border border-[#EAB308]/55 bg-[#0D3B38] text-lg font-extrabold text-[#FEF08A] shadow-sm">
                      {user.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                  )}

                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#10B981]" />
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="truncate text-sm font-extrabold text-[#141413]">
                    {user.name}
                  </h4>
                  <p className="truncate text-xs font-medium text-[#71717A]">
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
              <div className="px-2.5 pb-1.5 pt-1 text-[10px] font-extrabold uppercase tracking-[1.4px] text-[#71717A]">
                Account Menu
              </div>

              <ProfileSlide
                user={user}
                closeDropdown={() => setIsOpen(false)}
              />
            </div>

            {/* FOOTER LOGOUT */}
            <div className="border-t border-[#0D3B38]/10 bg-[#FAF9F6] p-2.5">
              <button
                type="button"
                onClick={handleLogout}
                disabled={loading}
                className="group flex w-full items-center justify-between rounded-full px-3.5 py-2.5 text-xs font-extrabold text-red-600 transition-all duration-200 hover:bg-red-600 hover:text-white hover:shadow-[0_10px_20px_rgba(220,38,38,0.24)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100/80 text-red-600 transition-colors group-hover:bg-white/20 group-hover:text-white">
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
