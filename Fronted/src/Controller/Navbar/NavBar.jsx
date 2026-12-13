import React, { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  X,
  Wrench,
  Sparkles,
  ArrowUpRight,
  Menu,
  Home,
  Info,
  PhoneCall,
} from "lucide-react";
import { Auth } from "./Auth";

const repairServices = [
  "Refrigerator Repair",
  "Washing Machine Repair",
  "AC Repair",
  "TV Repair",
  "Microwave Repair",
  "Water Purifier Repair",
  "Electrician",
  "Other Electronics",
];

export const NavBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchWrapperRef = useRef(null);

  const [searchValue, setSearchValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const filteredServices = repairServices.filter((item) =>
    item.toLowerCase().includes(searchValue.trim().toLowerCase()),
  );

  // SCROLL REACTIVE NAVBAR ELEVATION
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 14);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // CLOSE SUGGESTIONS ON OUTSIDE CLICK OR ESCAPE
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        searchWrapperRef.current &&
        !searchWrapperRef.current.contains(e.target)
      ) {
        setShowSuggestions(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowSuggestions(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // CLOSE MOBILE DRAWER ON ROUTE CHANGE
  useEffect(() => {
    setMobileMenuOpen(false);
    setShowSuggestions(false);
  }, [location.pathname]);

  const handleSearch = (value = searchValue) => {
    const query = value.trim();
    if (!query) return;

    const matchedService = repairServices.find(
      (item) => item.toLowerCase() === query.toLowerCase(),
    );

    const serviceToNavigate = matchedService || query;
    navigate(`/search?q=${encodeURIComponent(serviceToNavigate)}`);

    setSearchValue("");
    setShowSuggestions(false);
  };

  const handleSuggestionClick = (service) => {
    handleSearch(service);
  };

  const navItems = [
    { to: "/", label: "Home", icon: Home, end: true },
    { to: "/about", label: "About", icon: Info },
    { to: "/contact", label: "Contact", icon: PhoneCall },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

        @keyframes navDropIn {
          0% {
            opacity: 0;
            transform: translateY(-18px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes suggestPop {
          0% {
            opacity: 0;
            transform: translateY(-8px) scale(0.96);
          }
          70% {
            opacity: 1;
            transform: translateY(2px) scale(1.005);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes suggestItemSlide {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes btnShineSweep {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        @keyframes borderFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes mobileDrawerIn {
          0% {
            opacity: 0;
            transform: translateY(-12px) scale(0.98);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .fn-nav-enter {
          animation: navDropIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .fn-suggest-pop {
          animation: suggestPop 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .fn-suggest-row {
          opacity: 0;
          animation: suggestItemSlide 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .fn-shine::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.45),
            transparent
          );
          animation: btnShineSweep 3s infinite;
        }

        .fn-gradient-line {
          background-size: 200% 200%;
          animation: borderFlow 6s ease infinite;
        }

        .fn-mobile-drawer {
          animation: mobileDrawerIn 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <header
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className={`fn-nav-enter sticky top-0 z-50 w-full transition-all duration-300 ${
          isScrolled
            ? "border-b border-blue-100/90 bg-white/85 shadow-[0_12px_36px_rgba(37,99,235,0.08)] backdrop-blur-xl"
            : "border-b border-slate-200/70 bg-white/95 shadow-[0_4px_20px_rgba(15,23,42,0.03)] backdrop-blur-md"
        }`}
      >
        {/* Top Animated Gradient Hairline */}
        <div className="fn-gradient-line h-[2.5px] w-full bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-600" />

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 md:flex-nowrap md:gap-6 md:py-3.5 lg:px-8">
          {/* =====================================
              ANIMATED BRAND LOGO
          ====================================== */}
          <NavLink
            to="/"
            className="group flex shrink-0 items-center gap-2.5 text-decoration-none"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 text-white shadow-[0_8px_18px_rgba(37,99,235,0.28)] transition-all duration-300 group-hover:scale-110 group-hover:rotate-12 group-hover:shadow-[0_12px_24px_rgba(37,99,235,0.38)]">
              <Wrench
                size={19}
                strokeWidth={2.3}
                className="transition-transform duration-500 group-hover:-rotate-45"
              />
              <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-300 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-white bg-emerald-400" />
              </span>
            </div>

            <div className="flex items-baseline">
              <span className="bg-gradient-to-r from-slate-900 via-blue-900 to-slate-800 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent transition-all duration-300 group-hover:from-blue-600 group-hover:to-sky-500">
                Fix
              </span>
              <span className="bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent">
                Near
              </span>
              <span className="ml-0.5 inline-block h-2 w-2 rounded-full bg-sky-500 transition-transform duration-300 group-hover:scale-150" />
            </div>
          </NavLink>

          {/* =====================================
              INTERACTIVE SEARCH BAR + SUGGESTIONS
          ====================================== */}
          <div
            ref={searchWrapperRef}
            className="relative order-3 w-full md:order-2 md:max-w-md md:flex-1 lg:max-w-lg"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
              }}
              className="group/search flex h-11 w-full items-center gap-2 rounded-2xl border border-slate-200/90 bg-slate-50/80 pl-3.5 pr-1.5 transition-all duration-300 focus-within:-translate-y-0.5 focus-within:border-blue-400 focus-within:bg-white focus-within:shadow-[0_10px_28px_rgba(37,99,235,0.14)] focus-within:ring-4 focus-within:ring-blue-500/10 hover:border-blue-300 hover:bg-white"
            >
              <Search
                size={18}
                className="shrink-0 text-blue-600 transition-transform duration-300 group-focus-within/search:scale-115 group-focus-within/search:rotate-12"
              />

              <input
                type="text"
                placeholder="Search AC, Fridge, Electrician..."
                value={searchValue}
                onChange={(e) => {
                  setSearchValue(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                autoComplete="off"
                className="h-full w-full min-w-0 bg-transparent text-xs font-semibold text-slate-800 outline-none placeholder:font-medium placeholder:text-slate-400 sm:text-sm"
              />

              {searchValue && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchValue("");
                    setShowSuggestions(false);
                  }}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition-all duration-200 hover:rotate-90 hover:bg-slate-100 hover:text-blue-600 active:scale-90"
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}

              <button
                type="submit"
                className="fn-shine relative inline-flex h-8.5 shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-3.5 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(37,99,235,0.28)] transition-all duration-200 hover:scale-[1.03] hover:shadow-[0_10px_22px_rgba(37,99,235,0.38)] active:scale-95"
              >
                <Search size={13} />
                <span>Search</span>
              </button>
            </form>

            {/* ANIMATED SUGGESTIONS DROPDOWN */}
            {showSuggestions && (
              <div className="fn-suggest-pop absolute left-0 right-0 top-[calc(100%+10px)] z-50 overflow-hidden rounded-2xl border border-blue-100 bg-white/95 p-2 shadow-[0_20px_50px_rgba(15,23,42,0.14)] backdrop-blur-xl">
                <div className="flex items-center justify-between px-3 py-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-blue-600">
                    <Sparkles
                      size={11}
                      className="animate-spin"
                      style={{ animationDuration: "6s" }}
                    />
                    {searchValue.trim()
                      ? "Matching Services"
                      : "Popular Repair Services"}
                  </span>

                  <span className="text-[10px] font-semibold text-slate-400">
                    ESC to close
                  </span>
                </div>

                <div className="mt-1 max-h-64 space-y-0.5 overflow-y-auto">
                  {filteredServices.length > 0 ? (
                    filteredServices.map((item, idx) => (
                      <button
                        type="button"
                        key={item}
                        style={{ animationDelay: `${idx * 35}ms` }}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSuggestionClick(item)}
                        className="fn-suggest-row group/item flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-bold text-slate-700 transition-all duration-200 hover:translate-x-1 hover:bg-blue-50/90 hover:text-blue-700 sm:text-sm"
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-all duration-200 group-hover/item:scale-110 group-hover/item:bg-blue-600 group-hover/item:text-white">
                            <Search size={13} />
                          </span>
                          {item}
                        </span>

                        <ArrowUpRight
                          size={15}
                          className="text-slate-300 transition-all duration-200 group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5 group-hover/item:text-blue-600"
                        />
                      </button>
                    ))
                  ) : (
                    <div className="rounded-xl bg-slate-50 px-3.5 py-4 text-center text-xs font-medium text-slate-500">
                      No exact match found. Press{" "}
                      <span className="font-extrabold text-blue-600">
                        Enter
                      </span>{" "}
                      to search "{searchValue.trim()}".
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* =====================================
              NAVIGATION LINKS + AUTH + MOBILE MENU
          ====================================== */}
          <div className="order-2 flex shrink-0 items-center gap-2 sm:gap-4 md:order-3 lg:gap-6">
            {/* DESKTOP NAV LINKS */}
            <nav className="hidden items-center gap-1 rounded-2xl border border-slate-200/70 bg-slate-50/70 p-1 md:flex">
              {navItems.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `relative rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all duration-250 lg:px-4 lg:text-sm ${
                      isActive
                        ? "bg-white text-blue-600 shadow-[0_4px_12px_rgba(37,99,235,0.12)]"
                        : "text-slate-600 hover:-translate-y-0.5 hover:text-blue-600"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <span className="relative flex items-center gap-1.5">
                      {label}
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                      )}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* AUTH COMPONENT */}
            <Auth />

            {/* MOBILE MENU TOGGLE */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-90 md:hidden"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* =====================================
            MOBILE SLIDE-DOWN NAVIGATION DRAWER
        ====================================== */}
        {mobileMenuOpen && (
          <div className="fn-mobile-drawer border-t border-slate-100 bg-white/95 px-4 pb-4 pt-2 backdrop-blur-xl md:hidden">
            <nav className="flex flex-col gap-1.5">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-extrabold transition-all duration-200 ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-sm"
                        : "text-slate-700 hover:bg-blue-50 hover:text-blue-600"
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon size={17} />
                    {label}
                  </span>
                  <ArrowUpRight size={15} className="opacity-70" />
                </NavLink>
              ))}
            </nav>
          </div>
        )}
      </header>
    </>
  );
};
