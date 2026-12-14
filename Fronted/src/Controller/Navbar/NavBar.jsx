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
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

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

        /* Luxury Pill Search CTA (Forest Teal -> Metallic Gold Sweep + Shimmer) */
        .fn-luxury-search-btn {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1px solid rgba(234, 179, 8, 0.55);
          color: #FFFFFF;
          transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.28s ease,
                      color 0.25s ease;
        }

        .fn-luxury-search-btn::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }

        .fn-luxury-search-btn:hover::before {
          transform: translateX(0);
        }

        .fn-luxury-search-btn:hover {
          color: #141413;
          box-shadow: 0 8px 18px -4px rgba(217, 119, 6, 0.45);
        }

        .fn-luxury-search-btn::after {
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
          animation: btnShineSweep 3s infinite;
          z-index: 1;
          pointer-events: none;
        }

        .fn-luxury-search-btn > * {
          position: relative;
          z-index: 2;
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
        style={{ fontFamily: "'Sora', sans-serif" }}
        className={`fn-nav-enter sticky top-0 z-50 w-full transition-all duration-300 ${
          isScrolled
            ? "border-b border-[#0D3B38]/14 bg-[#FAF9F6]/90 shadow-[0_14px_38px_-10px_rgba(13,59,56,0.12)] backdrop-blur-xl"
            : "border-b border-[#0D3B38]/10 bg-white/95 shadow-[0_4px_20px_rgba(13,59,56,0.03)] backdrop-blur-md"
        }`}
      >
        {/* Top Animated Forest Teal & Metallic Gold Hairline */}
        <div className="fn-gradient-line h-[2.5px] w-full bg-gradient-to-r from-[#072422] via-[#0D3B38] via-[#EAB308] to-[#0D3B38]" />

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 md:flex-nowrap md:gap-6 md:py-3.5 lg:px-8">
          {/* =====================================
              ANIMATED BRAND LOGO
          ====================================== */}
          <NavLink
            to="/"
            className="group flex shrink-0 items-center gap-2.5 text-decoration-none"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-[#EAB308]/55 bg-[#0D3B38] text-[#EAB308] shadow-[0_8px_18px_rgba(13,59,56,0.24)] transition-all duration-300 group-hover:scale-110 group-hover:rotate-12 group-hover:shadow-[0_12px_24px_rgba(13,59,56,0.34)]">
              <Wrench
                size={19}
                strokeWidth={2.3}
                className="transition-transform duration-500 group-hover:-rotate-45"
              />
              <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EAB308] opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-white bg-[#10B981]" />
              </span>
            </div>

            <div className="flex items-baseline">
              <span className="text-2xl font-extrabold tracking-tight text-[#141413] transition-colors duration-300 group-hover:text-[#0D3B38]">
                Fix
              </span>
              <span className="bg-gradient-to-r from-[#0D3B38] via-[#B45309] to-[#D97706] bg-clip-text text-2xl font-extrabold tracking-tight text-transparent">
                Near
              </span>
              <span className="ml-0.5 inline-block h-2 w-2 rounded-full bg-[#EAB308] transition-transform duration-300 group-hover:scale-150" />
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
              className="group/search flex h-11 w-full items-center gap-2 rounded-full border border-[#0D3B38]/16 bg-[#FAF9F6] pl-4 pr-1.5 transition-all duration-300 focus-within:-translate-y-0.5 focus-within:border-[#0D3B38] focus-within:bg-white focus-within:shadow-[0_12px_28px_-6px_rgba(13,59,56,0.14)] focus-within:ring-4 focus-within:ring-[#EAB308]/25 hover:border-[#0D3B38]/35 hover:bg-white"
            >
              <Search
                size={17}
                className="shrink-0 text-[#0D3B38] transition-transform duration-300 group-focus-within/search:scale-115 group-focus-within/search:rotate-12 group-focus-within/search:text-[#D97706]"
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
                className="h-full w-full min-w-0 bg-transparent text-xs font-semibold text-[#141413] outline-none placeholder:font-medium placeholder:text-[#71717A] sm:text-sm"
              />

              {searchValue && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchValue("");
                    setShowSuggestions(false);
                  }}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#71717A] transition-all duration-200 hover:rotate-90 hover:bg-[#FAF9F6] hover:text-[#0D3B38] active:scale-90"
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}

              <button
                type="submit"
                className="fn-luxury-search-btn inline-flex h-8.5 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-xs font-extrabold shadow-[0_6px_16px_rgba(13,59,56,0.24)] hover:scale-[1.03] active:scale-95"
              >
                <Search size={13} />
                <span>Search</span>
              </button>
            </form>

            {/* ANIMATED SUGGESTIONS DROPDOWN */}
            {showSuggestions && (
              <div className="fn-suggest-pop absolute left-0 right-0 top-[calc(100%+10px)] z-50 overflow-hidden rounded-[24px] border border-[#0D3B38]/16 bg-white/98 p-2 shadow-[0_24px_55px_-12px_rgba(13,59,56,0.2)] backdrop-blur-xl">
                <div className="flex items-center justify-between px-3 py-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[1.4px] text-[#0D3B38]">
                    <Sparkles
                      size={11}
                      className="animate-spin text-[#D97706]"
                      style={{ animationDuration: "6s" }}
                    />
                    {searchValue.trim()
                      ? "Matching Services"
                      : "Popular Repair Services"}
                  </span>

                  <span className="text-[10px] font-semibold text-[#71717A]">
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
                        className="fn-suggest-row group/item flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left text-xs font-bold text-[#141413] transition-all duration-200 hover:translate-x-1 hover:bg-[#FAF9F6] hover:text-[#0D3B38] sm:text-sm"
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-xl border border-[#0D3B38]/12 bg-[#FAF9F6] text-[#0D3B38] transition-all duration-200 group-hover/item:scale-110 group-hover/item:border-[#EAB308] group-hover/item:bg-[#0D3B38] group-hover/item:text-[#EAB308]">
                            <Search size={13} />
                          </span>
                          {item}
                        </span>

                        <ArrowUpRight
                          size={15}
                          className="text-[#71717A]/60 transition-all duration-200 group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5 group-hover/item:text-[#D97706]"
                        />
                      </button>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-[#0D3B38]/10 bg-[#FAF9F6] px-3.5 py-4 text-center text-xs font-medium text-[#71717A]">
                      No exact match found. Press{" "}
                      <span className="font-extrabold text-[#0D3B38]">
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
            <nav className="hidden items-center gap-1 rounded-full border border-[#0D3B38]/14 bg-[#FAF9F6] p-1 md:flex">
              {navItems.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `relative rounded-full px-4 py-2 text-xs font-extrabold transition-all duration-250 lg:px-4.5 lg:text-sm ${
                      isActive
                        ? "border border-[#EAB308]/45 bg-[#0D3B38] text-white shadow-[0_6px_14px_rgba(13,59,56,0.22)]"
                        : "text-[#3F3F46] hover:-translate-y-0.5 hover:text-[#0D3B38]"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <span className="relative flex items-center gap-1.5">
                      {label}
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#EAB308]" />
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
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#0D3B38]/18 bg-[#FAF9F6] text-[#0D3B38] transition-all duration-200 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308] active:scale-90 md:hidden"
            >
              {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {/* =====================================
            MOBILE SLIDE-DOWN NAVIGATION DRAWER
        ====================================== */}
        {mobileMenuOpen && (
          <div className="fn-mobile-drawer border-t border-[#0D3B38]/10 bg-white/98 px-4 pb-4 pt-2.5 backdrop-blur-xl md:hidden">
            <nav className="flex flex-col gap-1.5">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-full px-4 py-3 text-sm font-extrabold transition-all duration-200 ${
                      isActive
                        ? "border border-[#EAB308]/50 bg-[#0D3B38] text-white shadow-sm"
                        : "text-[#141413] hover:bg-[#FAF9F6] hover:text-[#0D3B38]"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <Icon
                          size={17}
                          className={
                            isActive ? "text-[#EAB308]" : "text-[#0D3B38]"
                          }
                        />
                        {label}
                      </span>
                      <ArrowUpRight
                        size={15}
                        className={
                          isActive ? "text-[#FEF08A]" : "text-[#71717A]"
                        }
                      />
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
        )}
      </header>
    </>
  );
};
