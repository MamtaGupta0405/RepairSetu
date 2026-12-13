import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  Wrench,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  ShieldCheck,
  Clock,
  Headphones,
  ArrowUp,
  Sparkles,
} from "lucide-react";

import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";

export const Footer = () => {
  const footerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  const services = [
    "Refrigerator Repair",
    "Washing Machine Repair",
    "AC Repair",
    "TV Repair",
    "Microwave Repair",
    "Water Purifier Repair",
  ];

  const quickLinks = [
    ["Home", "/"],
    ["About Us", "/about"],
    ["All Services", "/"],
    ["Find Mechanics", "/search"],
    ["Contact Us", "/contact"],
  ];

  const socialLinks = [
    {
      name: "Facebook",
      icon: FaFacebookF,
      url: "#",
    },
    {
      name: "Instagram",
      icon: FaInstagram,
      url: "#",
    },
    {
      name: "LinkedIn",
      icon: FaLinkedinIn,
      url: "#",
    },
    {
      name: "Twitter",
      icon: FaXTwitter,
      url: "#",
    },
  ];

  // SCROLL REVEAL OBSERVER
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );

    if (footerRef.current) {
      observer.observe(footerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        @keyframes footerBorderFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes footerBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        @keyframes footerOrbFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-10px) scale(1.05); }
        }

        @keyframes footerSlideUp {
          0% {
            opacity: 0;
            transform: translateY(24px) scale(0.98);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .fn-footer-line {
          background-size: 200% 200%;
          animation: footerBorderFlow 7s ease infinite;
        }

        .fn-footer-shine::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.48),
            transparent
          );
          animation: footerBtnShine 3.2s infinite;
        }

        .fn-footer-orb {
          animation: footerOrbFloat 6s ease-in-out infinite;
        }

        .fn-reveal-hidden {
          opacity: 0;
          transform: translateY(24px);
        }

        .fn-reveal-1 { animation: footerSlideUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.05s forwards; }
        .fn-reveal-2 { animation: footerSlideUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.14s forwards; }
        .fn-reveal-3 { animation: footerSlideUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.22s forwards; }
        .fn-reveal-4 { animation: footerSlideUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.3s forwards; }
        .fn-reveal-5 { animation: footerSlideUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.38s forwards; }
        .fn-reveal-6 { animation: footerSlideUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.45s forwards; }
      `}</style>

      <footer
        ref={footerRef}
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="relative overflow-hidden border-t border-blue-100/90 bg-gradient-to-b from-white via-[#f8fbff] to-[#f1f6fd]"
      >
        {/* Top Animated Gradient Hairline */}
        <div className="fn-footer-line h-[3px] w-full bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-600" />

        {/* Subtle Ambient Background Orbs */}
        <div className="fn-footer-orb pointer-events-none absolute -left-28 top-24 h-80 w-80 rounded-full bg-blue-300/15 blur-3xl" />
        <div
          className="fn-footer-orb pointer-events-none absolute -right-28 bottom-16 h-80 w-80 rounded-full bg-sky-300/15 blur-3xl"
          style={{ animationDelay: "2s" }}
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 pb-10 pt-12 sm:px-8">
          {/* =====================================
              TOP CTA BANNER CARD
          ====================================== */}
          <div
            className={`mb-14 flex flex-col justify-between gap-6 rounded-3xl border border-blue-200/70 bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 p-6 text-white shadow-[0_18px_45px_rgba(37,99,235,0.22)] sm:p-8 lg:flex-row lg:items-center ${
              isVisible ? "fn-reveal-1" : "fn-reveal-hidden"
            }`}
          >
            <div className="max-w-xl">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white backdrop-blur-xs">
                <Sparkles
                  size={12}
                  className="animate-spin"
                  style={{ animationDuration: "6s" }}
                />
                Fast & Reliable Doorstep Repairs
              </div>

              <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Appliance acting up? Get an expert at your doorstep.
              </h2>

              <p className="mt-1.5 text-xs font-medium text-blue-50 sm:text-sm">
                Verified local technicians for AC, Refrigerator, Washing Machine
                & more — booked in seconds.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/search"
                className="fn-footer-shine group relative inline-flex items-center gap-2 overflow-hidden rounded-2xl bg-white px-5 py-3 text-xs font-extrabold text-blue-700 shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-95 sm:text-sm"
              >
                <span>Find a Mechanic</span>
                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/35 bg-white/10 px-5 py-3 text-xs font-extrabold text-white backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 active:scale-95 sm:text-sm"
              >
                Contact Support
              </Link>
            </div>
          </div>

          {/* =====================================
              MAIN 4-COLUMN GRID
          ====================================== */}
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {/* COLUMN 1: BRAND & SOCIALS */}
            <div className={isVisible ? "fn-reveal-2" : "fn-reveal-hidden"}>
              <Link to="/" className="group inline-flex items-center gap-2.5">
                <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 text-white shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition-all duration-300 group-hover:scale-110 group-hover:rotate-12">
                  <Wrench
                    size={21}
                    strokeWidth={2.3}
                    className="transition-transform duration-500 group-hover:-rotate-45"
                  />
                  <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-white bg-emerald-400" />
                  </span>
                </div>

                <div className="flex items-baseline">
                  <span className="text-2xl font-extrabold tracking-tight text-slate-900">
                    Fix
                  </span>
                  <span className="bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent">
                    Near
                  </span>
                  <span className="ml-0.5 inline-block h-2 w-2 rounded-full bg-sky-500 transition-transform duration-300 group-hover:scale-150" />
                </div>
              </Link>

              <p className="mt-4 max-w-xs text-sm font-medium leading-7 text-slate-500">
                Find trusted repair professionals near you. Get your home
                appliances repaired with convenience and confidence.
              </p>

              {/* Social Media Icons */}
              <div className="mt-6 flex items-center gap-2.5">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.url}
                      aria-label={social.name}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-2xs transition-all duration-300 hover:-translate-y-1.5 hover:rotate-6 hover:border-blue-500 hover:bg-gradient-to-br hover:from-blue-600 hover:to-sky-500 hover:text-white hover:shadow-[0_10px_20px_rgba(37,99,235,0.28)] active:scale-95"
                    >
                      <Icon size={17} />
                    </a>
                  );
                })}
              </div>
            </div>

            {/* COLUMN 2: QUICK LINKS */}
            <div className={isVisible ? "fn-reveal-3" : "fn-reveal-hidden"}>
              <h3 className="mb-5 flex items-center gap-2 text-base font-extrabold text-slate-900">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                Quick Links
              </h3>

              <ul className="space-y-3">
                {quickLinks.map(([label, path]) => (
                  <li key={label}>
                    <Link
                      to={path}
                      className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-all duration-200 hover:translate-x-1.5 hover:text-blue-600"
                    >
                      <ArrowRight
                        size={14}
                        className="text-blue-500 transition-transform duration-200 group-hover:translate-x-1"
                      />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* COLUMN 3: OUR SERVICES (ORIGINAL ROUTE "/" PRESERVED) */}
            <div className={isVisible ? "fn-reveal-4" : "fn-reveal-hidden"}>
              <h3 className="mb-5 flex items-center gap-2 text-base font-extrabold text-slate-900">
                <span className="h-2 w-2 rounded-full bg-sky-500" />
                Our Services
              </h3>

              <ul className="space-y-3">
                {services.map((service) => (
                  <li key={service}>
                    <Link
                      to="/"
                      className="group inline-flex items-center gap-2.5 text-sm font-semibold text-slate-600 transition-all duration-200 hover:translate-x-1.5 hover:text-blue-600"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-all duration-200 group-hover:scale-110 group-hover:rotate-12 group-hover:bg-blue-600 group-hover:text-white">
                        <Wrench size={12} />
                      </span>
                      {service}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* COLUMN 4: GET IN TOUCH */}
            <div className={isVisible ? "fn-reveal-5" : "fn-reveal-hidden"}>
              <h3 className="mb-5 flex items-center gap-2 text-base font-extrabold text-slate-900">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                Get In Touch
              </h3>

              <div className="space-y-3.5">
                {/* Location */}
                <div className="group flex items-start gap-3 rounded-2xl border border-slate-200/70 bg-white/80 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-xs">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-transform duration-200 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white">
                    <MapPin size={17} />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Location
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-slate-800">
                      Serving your nearby areas
                    </p>
                  </div>
                </div>

                {/* Email */}
                <a
                  href="mailto:support@fixnear.com"
                  className="group flex items-start gap-3 rounded-2xl border border-slate-200/70 bg-white/80 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-xs"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 transition-transform duration-200 group-hover:scale-110 group-hover:bg-sky-500 group-hover:text-white">
                    <Mail size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Email
                    </p>
                    <p className="mt-0.5 truncate text-sm font-bold text-slate-800 group-hover:text-blue-600">
                      support@fixnear.com
                    </p>
                  </div>
                </a>

                {/* Phone */}
                <div className="group flex items-start gap-3 rounded-2xl border border-slate-200/70 bg-white/80 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-xs">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-transform duration-200 group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-white">
                    <Phone size={17} />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Phone
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-slate-800">
                      Contact support
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* =====================================
              TRUST PILLARS STRIP
          ====================================== */}
          <div
            className={`mt-12 grid grid-cols-1 gap-4 border-t border-slate-200/80 pt-8 sm:grid-cols-3 ${
              isVisible ? "fn-reveal-6" : "fn-reveal-hidden"
            }`}
          >
            <div className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-2xs transition-all duration-250 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-transform duration-250 group-hover:scale-110 group-hover:rotate-3">
                <ShieldCheck size={21} />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  Trusted Professionals
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Find verified repair professionals
                </p>
              </div>
            </div>

            <div className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-2xs transition-all duration-250 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-transform duration-250 group-hover:scale-110 group-hover:-rotate-3">
                <Clock size={21} />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  Convenient Service
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Discover nearby repair services
                </p>
              </div>
            </div>

            <div className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-2xs transition-all duration-250 hover:-translate-y-1 hover:border-sky-300 hover:shadow-md">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 transition-transform duration-250 group-hover:scale-110 group-hover:rotate-3">
                <Headphones size={21} />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  Dedicated Support
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Assistance for every booking
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================
            BOTTOM BAR + SCROLL TO TOP
        ====================================== */}
        <div className="relative z-10 border-t border-slate-200/80 bg-white/80 backdrop-blur-xs">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-5 sm:px-8 md:flex-row">
            <p className="text-center text-xs font-medium text-slate-500 sm:text-sm">
              © {new Date().getFullYear()}{" "}
              <span className="font-extrabold text-blue-600">FixNear</span>. All
              rights reserved.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-bold sm:text-sm">
              <Link
                to="/privacy-policy"
                className="text-slate-500 transition-colors hover:text-blue-600"
              >
                Privacy Policy
              </Link>

              <Link
                to="/terms"
                className="text-slate-500 transition-colors hover:text-blue-600"
              >
                Terms & Conditions
              </Link>

              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Scroll back to top"
                className="group inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/80 px-3 py-1.5 text-xs font-extrabold text-blue-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-600 hover:text-white active:scale-95"
              >
                <span>Top</span>
                <ArrowUp
                  size={13}
                  className="transition-transform duration-200 group-hover:-translate-y-0.5"
                />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
