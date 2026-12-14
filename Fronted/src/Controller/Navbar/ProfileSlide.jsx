import React from "react";
import { NavLink } from "react-router-dom";
import {
  UserRound,
  CalendarCheck2,
  LayoutDashboard,
  Wrench,
  ChevronRight,
} from "lucide-react";

export const ProfileSlide = ({ user, closeDropdown }) => {
  const userMenu = [
    {
      icon: UserRound,
      title: "My Profile",
      path: "/profile",
      iconStyle:
        "border-[#0D3B38]/12 bg-[#FAF9F6] text-[#0D3B38] group-hover:border-[#EAB308]/60 group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]",
    },
    {
      icon: CalendarCheck2,
      title: "My Bookings",
      path: "/my-bookings",
      iconStyle:
        "border-[#EAB308]/35 bg-[#FEFCE8] text-[#B45309] group-hover:border-[#EAB308] group-hover:bg-[#0D3B38] group-hover:text-[#FEF08A]",
    },
  ];

  const mechanicMenu = [
    {
      icon: LayoutDashboard,
      title: "Mechanic Dashboard",
      path: "/mechanic/dashboard",
      iconStyle:
        "border-[#0D3B38]/12 bg-[#FAF9F6] text-[#0D3B38] group-hover:border-[#EAB308]/60 group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]",
    },
    {
      icon: CalendarCheck2,
      title: "My Bookings",
      path: "/mechanic/my-bookings",
      iconStyle:
        "border-[#EAB308]/35 bg-[#FEFCE8] text-[#B45309] group-hover:border-[#EAB308] group-hover:bg-[#0D3B38] group-hover:text-[#FEF08A]",
    },
    {
      icon: UserRound,
      title: "My Profile",
      path: "/profile",
      iconStyle:
        "border-[#0D3B38]/12 bg-[#FAF9F6] text-[#0D3B38] group-hover:border-[#EAB308]/60 group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]",
    },
  ];

  const adminMenu = [
    {
      icon: LayoutDashboard,
      title: "Admin Dashboard",
      path: "/admin/dashboard",
      iconStyle:
        "border-[#0D3B38]/12 bg-[#FAF9F6] text-[#0D3B38] group-hover:border-[#EAB308]/60 group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]",
    },
    {
      icon: Wrench,
      title: "Manage Mechanics",
      path: "/admin/mechanics",
      iconStyle:
        "border-[#EAB308]/35 bg-[#FEFCE8] text-[#B45309] group-hover:border-[#EAB308] group-hover:bg-[#0D3B38] group-hover:text-[#FEF08A]",
    },
    {
      icon: UserRound,
      title: "My Profile",
      path: "/profile",
      iconStyle:
        "border-[#0D3B38]/12 bg-[#FAF9F6] text-[#0D3B38] group-hover:border-[#EAB308]/60 group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]",
    },
  ];

  let menuItems = userMenu;
  if (user?.role === "mechanic") {
    menuItems = mechanicMenu;
  } else if (user?.role === "admin") {
    menuItems = adminMenu;
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes psRowStagger {
          0% {
            opacity: 0;
            transform: translateX(-8px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .ps-row-in {
          opacity: 0;
          animation: psRowStagger 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <nav
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="flex flex-col gap-1.5"
      >
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={closeDropdown}
              style={{ animationDelay: `${index * 45}ms` }}
              className={({ isActive }) =>
                `ps-row-in group flex items-center justify-between rounded-2xl border px-2.5 py-2 transition-all duration-200 active:scale-[0.98] ${
                  isActive
                    ? "border-[#EAB308]/55 bg-[#0D3B38] text-white shadow-[0_8px_18px_-6px_rgba(13,59,56,0.3)]"
                    : "border-transparent text-[#141413] hover:translate-x-1 hover:border-[#0D3B38]/12 hover:bg-[#FAF9F6] hover:text-[#0D3B38]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 group-hover:scale-105 ${
                        isActive
                          ? "border-[#EAB308]/65 bg-[#EAB308]/16 text-[#EAB308] shadow-2xs"
                          : item.iconStyle
                      }`}
                    >
                      <Icon size={16} />
                    </span>

                    <span className="text-xs font-extrabold sm:text-sm">
                      {item.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#EAB308]" />
                    )}
                    <ChevronRight
                      size={15}
                      className={`transition-transform duration-200 ${
                        isActive
                          ? "text-[#FEF08A]"
                          : "text-[#71717A]/60 group-hover:translate-x-0.5 group-hover:text-[#D97706]"
                      }`}
                    />
                  </div>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </>
  );
};
