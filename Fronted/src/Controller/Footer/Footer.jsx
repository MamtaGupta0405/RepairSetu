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
  ArrowUpRight,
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

  const trustBadges = [
    { icon: ShieldCheck, label: "Verified Technicians" },
    { icon: Clock, label: "Same-Day Doorstep" },
    { icon: Headphones, label: "Dedicated Support" },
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
      { threshold: 0.08 },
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
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes footerBorderFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes footerBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        @keyframes footerSlideUp {
          0% {
            opacity: 0;
            transform: translateY(22px) scale(0.985);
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
            rgba(255, 255, 255, 0.45),
            transparent
          );
          animation: footerBtnShine 3.2s infinite;
        }

        .fn-reveal-hidden {
          opacity: 0;
          transform: translateY(22px);
        }

        .fn-reveal-1 { animation: footerSlideUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.05s forwards; }
        .fn-reveal-2 { animation: footerSlideUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.14s forwards; }
        .fn-reveal-3 { animation: footerSlideUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.22s forwards; }
      `}</style>

      <footer
        ref={footerRef}
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="relative overflow-hidden border-t border-[#E2DFD7]"
      >
        {/* =====================================
            ZONE 1: LIGHT SERVICE DISCOVERY & CTA STRIP
        ====================================== */}
        <div className="bg-gradient-to-b from-[#FAF9F6] to-[#F1F6F4] px-5 py-12 sm:px-8">
          <div
            className={`mx-auto max-w-7xl ${
              isVisible ? "fn-reveal-1" : "fn-reveal-hidden"
            }`}
          >
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              {/* Left: Heading + Interactive Service Pill Cloud */}
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#0D3B38]/20 bg-white px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[1.6px] text-[#0D3B38] shadow-2xs">
                  <Sparkles size={12} className="text-[#D97706]" />
                  Doorstep Appliance Care
                </div>

                <h2 className="text-2xl font-extrabold tracking-tight text-[#141413] sm:text-3xl">
                  Need a reliable technician{" "}
                  <span className="text-[#0D3B38]">near you today?</span>
                </h2>

                {/* Clickable Service Pills */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {services.map((service) => (
                    <Link
                      key={service}
                      to="/"
                      className="group inline-flex items-center gap-1.5 rounded-full border border-[#E2DFD7] bg-white px-3.5 py-1.5 text-xs font-bold text-[#3F3F46] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308]"
                    >
                      <Wrench
                        size={12}
                        className="text-[#D97706] transition-colors group-hover:text-[#EAB308]"
                      />
                      <span>{service}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Right: Action Buttons */}
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <Link
                  to="/search"
                  className="fn-footer-shine group relative inline-flex items-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-6 py-3.5 text-xs font-extrabold text-white shadow-[0_12px_26px_rgba(13,59,56,0.24)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-95 sm:text-sm"
                >
                  <span>Find a Mechanic</span>
                  <ArrowRight
                    size={16}
                    className="text-[#EAB308] transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#0D3B38]/25 bg-white px-6 py-3.5 text-xs font-extrabold text-[#0D3B38] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#0D3B38]/5 active:scale-95 sm:text-sm"
                >
                  <span>Contact Support</span>
                  <ArrowUpRight size={15} className="text-[#D97706]" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Animated Metallic Gold & Forest Teal Divider */}
        <div className="fn-footer-line h-[3px] w-full bg-gradient-to-r from-[#0D3B38] via-[#EAB308] to-[#134E4A]" />

        {/* =====================================
            ZONE 2: DARK FOREST TEAL MAIN FOOTER
        ====================================== */}
        <div className="relative bg-gradient-to-b from-[#072422] via-[#0D3B38] to-[#082926] text-white">
          {/* Subtle Blueprint Grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-[#EAB308]/10 blur-3xl" />

          <div
            className={`relative z-10 mx-auto max-w-7xl px-5 py-12 sm:px-8 ${
              isVisible ? "fn-reveal-2" : "fn-reveal-hidden"
            }`}
          >
            {/* 12-COLUMN 3-ZONE GRID */}
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
              {/* LEFT ZONE (5 COLS): BRAND, TRUST BADGES & SOCIALS */}
              <div className="lg:col-span-5">
                <Link to="/" className="group inline-flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#EAB308] text-[#141413] shadow-[0_8px_22px_rgba(234,179,8,0.28)] transition-all duration-300 group-hover:scale-105 group-hover:rotate-12">
                    <Wrench
                      size={21}
                      strokeWidth={2.4}
                      className="transition-transform duration-500 group-hover:-rotate-45"
                    />
                  </div>

                  <div className="flex items-baseline">
                    <span className="text-2xl font-extrabold tracking-tight text-white">
                      Fix
                    </span>
                    <span className="text-2xl font-extrabold tracking-tight text-[#EAB308]">
                      Near
                    </span>
                    <span className="text-2xl font-extrabold text-[#FACC15]">
                      .
                    </span>
                  </div>
                </Link>

                <p className="mt-4 max-w-md text-sm font-medium leading-7 text-white/70">
                  Find trusted repair professionals near you. Get your home
                  appliances repaired with transparent pricing, direct chat, and
                  complete peace of mind.
                </p>

                {/* Compact Trust Badges */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {trustBadges.map((badge) => {
                    const Icon = badge.icon;
                    return (
                      <span
                        key={badge.label}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-bold text-white/85"
                      >
                        <Icon size={14} className="text-[#EAB308]" />
                        {badge.label}
                      </span>
                    );
                  })}
                </div>

                {/* Social Icons */}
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
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white/80 transition-all duration-250 hover:-translate-y-1 hover:border-[#EAB308] hover:bg-[#EAB308] hover:text-[#141413] active:scale-95"
                      >
                        <Icon size={16} />
                      </a>
                    );
                  })}
                </div>
              </div>

              {/* CENTER ZONE (3 COLS): QUICK LINKS */}
              <div className="lg:col-span-3">
                <h3 className="mb-5 text-xs font-extrabold uppercase tracking-[1.8px] text-[#EAB308]">
                  Quick Links
                </h3>

                <ul className="space-y-3">
                  {quickLinks.map(([label, path]) => (
                    <li key={label}>
                      <Link
                        to={path}
                        className="group inline-flex items-center gap-2.5 text-sm font-semibold text-white/75 transition-all duration-200 hover:translate-x-1.5 hover:text-[#EAB308]"
                      >
                        <ArrowRight
                          size={14}
                          className="text-[#EAB308]/70 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#EAB308]"
                        />
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* RIGHT ZONE (4 COLS): UNIFIED CONTACT CARD */}
              <div className="lg:col-span-4">
                <h3 className="mb-5 text-xs font-extrabold uppercase tracking-[1.8px] text-[#EAB308]">
                  Get In Touch
                </h3>

                <div className="divide-y divide-white/10 rounded-2xl border border-white/12 bg-white/[0.05] backdrop-blur-xs">
                  {/* Location */}
                  <div className="flex items-center gap-3.5 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAB308]/15 text-[#EAB308]">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/50">
                        Location
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-white sm:text-sm">
                        Serving your nearby areas
                      </p>
                    </div>
                  </div>

                  {/* Email */}
                  <a
                    href="mailto:support@fixnear.com"
                    className="group flex items-center gap-3.5 p-4 transition-colors hover:bg-white/[0.05]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAB308]/15 text-[#EAB308] transition-colors group-hover:bg-[#EAB308] group-hover:text-[#141413]">
                      <Mail size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/50">
                        Email Support
                      </p>
                      <p className="mt-0.5 truncate text-xs font-bold text-white group-hover:text-[#EAB308] sm:text-sm">
                        support@fixnear.com
                      </p>
                    </div>
                  </a>

                  {/* Phone */}
                  <Link
                    to="/contact"
                    className="group flex items-center gap-3.5 p-4 transition-colors hover:bg-white/[0.05]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAB308]/15 text-[#EAB308] transition-colors group-hover:bg-[#EAB308] group-hover:text-[#141413]">
                      <Phone size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/50">
                        Phone & Help Desk
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-white group-hover:text-[#EAB308] sm:text-sm">
                        Contact support
                      </p>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            {/* =====================================
                BOTTOM LEGAL & SCROLL BAR
            ====================================== */}
            <div
              className={`mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row ${
                isVisible ? "fn-reveal-3" : "fn-reveal-hidden"
              }`}
            >
              <p className="text-center text-xs font-medium text-white/65 sm:text-left sm:text-sm">
                © {new Date().getFullYear()}{" "}
                <span className="font-extrabold text-white">FixNear</span>
                <span className="font-extrabold text-[#EAB308]">.</span> All
                rights reserved.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-bold sm:text-sm">
                <Link
                  to="/privacy-policy"
                  className="text-white/70 transition-colors hover:text-[#EAB308]"
                >
                  Privacy Policy
                </Link>

                <Link
                  to="/terms"
                  className="text-white/70 transition-colors hover:text-[#EAB308]"
                >
                  Terms & Conditions
                </Link>

                <button
                  type="button"
                  onClick={scrollToTop}
                  aria-label="Scroll back to top"
                  className="group inline-flex items-center gap-1.5 rounded-xl bg-[#EAB308] px-3.5 py-2 text-xs font-extrabold text-[#141413] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FACC15] active:scale-95"
                >
                  <span>Top</span>
                  <ArrowUp
                    size={14}
                    className="transition-transform duration-200 group-hover:-translate-y-0.5"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
