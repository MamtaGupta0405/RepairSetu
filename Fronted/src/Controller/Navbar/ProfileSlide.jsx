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
        "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white",
    },
    {
      icon: CalendarCheck2,
      title: "My Bookings",
      path: "/my-bookings",
      iconStyle:
        "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white",
    },
  ];

  const mechanicMenu = [
    {
      icon: LayoutDashboard,
      title: "Mechanic Dashboard",
      path: "/mechanic/dashboard",
      iconStyle:
        "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white",
    },
    {
      icon: CalendarCheck2,
      title: "My Bookings",
      path: "/mechanic/my-bookings",
      iconStyle:
        "bg-sky-50 text-sky-600 group-hover:bg-sky-500 group-hover:text-white",
    },
    {
      icon: UserRound,
      title: "My Profile",
      path: "/profile",
      iconStyle:
        "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white",
    },
  ];

  const adminMenu = [
    {
      icon: LayoutDashboard,
      title: "Admin Dashboard",
      path: "/admin/dashboard",
      iconStyle:
        "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white",
    },
    {
      icon: Wrench,
      title: "Manage Mechanics",
      path: "/admin/mechanics",
      iconStyle:
        "bg-sky-50 text-sky-600 group-hover:bg-sky-500 group-hover:text-white",
    },
    {
      icon: UserRound,
      title: "My Profile",
      path: "/profile",
      iconStyle:
        "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white",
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

      <nav className="flex flex-col gap-1">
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
                `ps-row-in group flex items-center justify-between rounded-2xl px-2.5 py-2 transition-all duration-200 active:scale-[0.98] ${
                  isActive
                    ? "bg-blue-50/90 text-blue-700"
                    : "text-slate-700 hover:translate-x-1 hover:bg-slate-50 hover:text-blue-700"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl transition-all duration-200 group-hover:scale-105 ${
                        isActive
                          ? "bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-xs"
                          : item.iconStyle
                      }`}
                    >
                      <Icon size={16} />
                    </span>

                    <span className="text-xs font-bold sm:text-sm">
                      {item.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    )}
                    <ChevronRight
                      size={15}
                      className={`transition-transform duration-200 ${
                        isActive
                          ? "text-blue-600"
                          : "text-slate-300 group-hover:translate-x-0.5 group-hover:text-blue-600"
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
