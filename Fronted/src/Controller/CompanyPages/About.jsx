import React from "react";
import { NavBar } from "../Navbar/NavBar";

import {
  Wrench,
  MapPin,
  ShieldCheck,
  Clock,
  HeartHandshake,
  Target,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Compass,
  ArrowUpRight,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

export const About = () => {
  const navigate = useNavigate();

  const whyFixNearItems = [
    {
      title: "Discover Nearby Mechanics",
      desc: "Explore repair professionals around your location.",
      icon: MapPin,
      accent:
        "bg-[#0D3B38] text-[#EAB308] group-hover:bg-[#EAB308] group-hover:text-[#141413]",
    },
    {
      title: "Appliance-Based Discovery",
      desc: "Find professionals according to repair requirements.",
      icon: Wrench,
      accent:
        "bg-amber-50 text-[#D97706] group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]",
    },
    {
      title: "Connect & Communicate",
      desc: "Get in touch with mechanics for your repair needs.",
      icon: HeartHandshake,
      accent:
        "bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white",
    },
  ];

  const journeySteps = [
    {
      step: "01",
      title: "Discover",
      desc: "Find nearby professionals",
      detail:
        "Browse verified technicians serving your neighborhood based on the exact appliance issue.",
      icon: MapPin,
      badge: "bg-[#0D3B38] text-[#EAB308]",
    },
    {
      step: "02",
      title: "Choose",
      desc: "Select a suitable mechanic",
      detail:
        "Compare service expertise, availability, and transparent pricing before confirming.",
      icon: Wrench,
      badge: "bg-[#EAB308] text-[#141413]",
    },
    {
      step: "03",
      title: "Connect",
      desc: "Discuss your repair requirements",
      detail:
        "Message directly, finalize your service quote, and get reliable doorstep repair.",
      icon: Clock,
      badge: "bg-emerald-600 text-white",
    },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes abWaveUp {
          0% {
            opacity: 0;
            transform: translateY(22px) scale(0.985);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes abFloatSlow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }

        @keyframes abFloatDelayed {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }

        @keyframes abOrbFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-10px) scale(1.04); }
        }

        @keyframes abRingSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes abBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .ab-wave-1 { opacity: 0; animation: abWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.05s forwards; }
        .ab-wave-2 { opacity: 0; animation: abWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.14s forwards; }
        .ab-wave-3 { opacity: 0; animation: abWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.22s forwards; }
        .ab-wave-4 { opacity: 0; animation: abWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.30s forwards; }

        .ab-float { animation: abFloatSlow 5s ease-in-out infinite; }
        .ab-float-delay { animation: abFloatDelayed 5.5s ease-in-out 1.6s infinite; }
        .ab-orb-float { animation: abOrbFloat 6.5s ease-in-out infinite; }
        .ab-orb-float-delay { animation: abOrbFloat 7.5s ease-in-out 2s infinite; }
        .ab-ring-spin { animation: abRingSpin 30s linear infinite; }

        .ab-shine::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(234, 179, 8, 0.38),
            transparent
          );
          animation: abBtnShine 3s infinite;
        }
      `}</style>

      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-b from-[#F1F6F4] via-[#FAF9F6] to-[#F5F1E8] text-[#141413]"
      >
        <NavBar />

        {/* Ambient Animated Teal & Gold Glow Orbs */}
        <div className="ab-orb-float pointer-events-none fixed -left-28 top-32 h-96 w-96 rounded-full bg-[#0D3B38]/[0.07] blur-3xl" />
        <div className="ab-orb-float-delay pointer-events-none fixed -right-28 top-60 h-96 w-96 rounded-full bg-[#EAB308]/[0.12] blur-3xl" />

        {/* =====================================
            TOP NAVIGATION BREADCRUMB BAR
        ====================================== */}
        <div className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 pt-6 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="group inline-flex items-center gap-2 rounded-xl border border-[#E2DFD7] bg-white px-4 py-2.5 text-xs font-extrabold text-[#0D3B38] shadow-2xs transition-all duration-200 hover:-translate-x-1 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white active:scale-95 sm:text-sm"
          >
            <ArrowLeft
              size={16}
              className="transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-[#EAB308]"
            />
            Back
          </button>

          <span className="hidden items-center gap-2 rounded-full border border-[#E2DFD7] bg-white px-3.5 py-1.5 text-xs font-bold text-[#71717A] shadow-2xs sm:inline-flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            FixNear • Doorstep Repair Discovery
          </span>
        </div>

        {/* =====================================
            EDITORIAL SPLIT HERO SECTION
        ====================================== */}
        <section className="relative z-10 py-12 sm:py-16 lg:py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            {/* LEFT CONTENT (7 COLS) */}
            <div className="ab-wave-1 lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#0D3B38]/20 bg-white px-4 py-1.5 shadow-2xs">
                <Sparkles
                  size={13}
                  className="animate-spin text-[#D97706]"
                  style={{ animationDuration: "6s" }}
                />
                <span className="text-[11px] font-extrabold uppercase tracking-[1.8px] text-[#0D3B38]">
                  About FixNear
                </span>
              </div>

              <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-[#141413] sm:text-5xl lg:text-[56px]">
                Repairs Made
                <br />
                <span className="text-[#0D3B38]">Simple & </span>
                <span className="bg-gradient-to-r from-[#D97706] via-[#EAB308] to-[#CA8A04] bg-clip-text text-transparent">
                  Nearby.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base font-medium leading-8 text-[#3F3F46] sm:text-[17px]">
                FixNear helps you discover nearby repair professionals for your
                home appliances. Finding the right mechanic for your repair
                needs becomes easier, faster and more convenient.
              </p>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/"
                  className="ab-shine group relative inline-flex items-center gap-2.5 overflow-hidden rounded-2xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_14px_30px_rgba(13,59,56,0.26)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-95"
                >
                  <span>Explore FixNear</span>
                  <ArrowRight
                    size={17}
                    className="text-[#EAB308] transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-2 rounded-2xl border border-[#0D3B38]/25 bg-white px-6 py-3.5 text-sm font-extrabold text-[#0D3B38] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#F1F6F4] active:scale-95"
                >
                  <span>Contact Us</span>
                  <ArrowUpRight
                    size={16}
                    className="text-[#D97706] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              </div>
            </div>

            {/* RIGHT ARCHITECTURAL SHOWCASE CARD (5 COLS) */}
            <div className="ab-wave-2 lg:col-span-5">
              <div className="relative overflow-hidden rounded-[32px] border border-[#EAB308]/35 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] p-6 text-white shadow-[0_26px_60px_rgba(13,59,56,0.28)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_32px_70px_rgba(13,59,56,0.34)] sm:p-8">
                {/* Blueprint Grid Overlay */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
                    backgroundSize: "32px 32px",
                  }}
                />
                {/* Rotating Dashed Blueprint Ring */}
                <div className="ab-ring-spin pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full border-[2px] border-dashed border-[#EAB308]/25" />
                <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border-[20px] border-[#EAB308]/10" />

                <div className="relative z-10">
                  {/* Top Live Badge */}
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#EAB308]/40 bg-white/[0.08] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[1.6px] text-[#EAB308]">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                      </span>
                      Local Network
                    </span>

                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAB308] text-[#141413] shadow-md transition-transform duration-300 hover:scale-110 hover:rotate-12">
                      <Wrench size={20} strokeWidth={2.4} />
                    </div>
                  </div>

                  <h2 className="mt-6 text-xl font-extrabold leading-snug sm:text-2xl">
                    Built to bridge households & skilled technicians.
                  </h2>

                  <p className="mt-2 text-xs font-medium leading-6 text-white/75">
                    No endless phone calls—discover local specialists, agree on
                    pricing, and get your appliance fixed right at home.
                  </p>

                  {/* 2 Alternating Floating Feature Highlights */}
                  <div className="mt-6 space-y-3">
                    <div className="ab-float group flex items-center gap-3.5 rounded-2xl border border-white/15 bg-white/[0.07] p-3.5 backdrop-blur-xs transition-colors hover:border-[#EAB308]/45 hover:bg-white/[0.11]">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAB308]/20 text-[#EAB308] transition-transform duration-200 group-hover:scale-110">
                        <MapPin size={19} />
                      </div>
                      <div>
                        <strong className="block text-xs font-extrabold text-white sm:text-sm">
                          Nearby Mechanics
                        </strong>
                        <small className="text-[11px] font-medium text-white/65">
                          Find repair professionals in your area
                        </small>
                      </div>
                    </div>

                    <div className="ab-float-delay group flex items-center gap-3.5 rounded-2xl border border-white/15 bg-white/[0.07] p-3.5 backdrop-blur-xs transition-colors hover:border-emerald-400/45 hover:bg-white/[0.11]">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300 transition-transform duration-200 group-hover:scale-110">
                        <ShieldCheck size={19} />
                      </div>
                      <div>
                        <strong className="block text-xs font-extrabold text-white sm:text-sm">
                          Convenient Repairs
                        </strong>
                        <small className="text-[11px] font-medium text-white/65">
                          Direct chat & upfront service offers
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================
            WHAT IS FIXNEAR (ASYMMETRIC BENTO GRID)
        ====================================== */}
        <section className="ab-wave-3 relative z-10 py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 flex flex-col justify-between gap-4 border-b border-[#E2DFD7] pb-8 md:flex-row md:items-end">
              <div>
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#0D3B38]/20 bg-white px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[1.6px] text-[#0D3B38]">
                  <Compass size={13} className="text-[#D97706]" />
                  Our Purpose
                </div>

                <h2 className="text-3xl font-extrabold tracking-tight text-[#141413] sm:text-4xl">
                  What is{" "}
                  <span className="text-[#0D3B38]">
                    FixNear<span className="text-[#EAB308]">?</span>
                  </span>
                </h2>
              </div>

              <p className="max-w-lg text-sm font-medium leading-7 text-[#71717A]">
                FixNear is a repair discovery platform designed to make finding
                appliance repair services more convenient. We aim to connect
                customers with nearby mechanics through a simple and accessible
                experience.
              </p>
            </div>

            {/* 12-Col Bento Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* FEATURED DARK ANCHOR CARD: OUR MISSION (5 COLS) */}
              <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#EAB308]/35 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] p-7 text-white shadow-[0_18px_45px_rgba(13,59,56,0.22)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_55px_rgba(13,59,56,0.3)] sm:p-8 lg:col-span-5">
                <div className="pointer-events-none absolute -bottom-12 -right-12 h-44 w-44 rounded-full bg-[#EAB308]/15 blur-2xl" />

                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#EAB308] text-[#141413] shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                      <Target size={25} />
                    </div>
                    <span className="font-mono text-xs font-extrabold tracking-widest text-[#EAB308]/80">
                      01 / MISSION
                    </span>
                  </div>

                  <h3 className="mt-7 text-2xl font-extrabold">Our Mission</h3>

                  <p className="mt-3 text-sm font-medium leading-7 text-white/80">
                    To simplify the process of finding nearby appliance repair
                    professionals and make repair services more accessible to
                    customers.
                  </p>
                </div>

                <div className="mt-8 border-t border-white/15 pt-4 text-xs font-bold text-[#EAB308]">
                  Fast discovery • Local trust • Direct booking
                </div>
              </div>

              {/* STACKED CARDS: VISION & APPROACH (7 COLS) */}
              <div className="flex flex-col gap-6 lg:col-span-7">
                {/* OUR VISION */}
                <div className="group relative overflow-hidden rounded-3xl border border-[#E2DFD7] bg-white p-7 shadow-[0_10px_30px_rgba(13,59,56,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0D3B38]/40 hover:shadow-[0_18px_40px_rgba(13,59,56,0.1)]">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#F1F6F4] text-[#0D3B38] transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
                      <Sparkles size={24} />
                    </div>
                    <span className="font-mono text-xs font-extrabold tracking-widest text-[#71717A]">
                      02 / VISION
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-extrabold text-[#141413]">
                    Our Vision
                  </h3>

                  <p className="mt-2.5 text-sm font-medium leading-7 text-[#71717A]">
                    To build a convenient platform where customers can discover
                    repair professionals and connect with the right service
                    providers.
                  </p>
                </div>

                {/* OUR APPROACH */}
                <div className="group relative overflow-hidden rounded-3xl border border-[#E2DFD7] bg-white p-7 shadow-[0_10px_30px_rgba(13,59,56,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D97706]/50 hover:shadow-[0_18px_40px_rgba(217,119,6,0.1)]">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-[#D97706] transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-[#EAB308] group-hover:text-[#141413]">
                      <HeartHandshake size={24} />
                    </div>
                    <span className="font-mono text-xs font-extrabold tracking-widest text-[#71717A]">
                      03 / APPROACH
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-extrabold text-[#141413]">
                    Our Approach
                  </h3>

                  <p className="mt-2.5 text-sm font-medium leading-7 text-[#71717A]">
                    We focus on simplicity, accessibility and connecting people
                    with repair professionals in their nearby areas.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================
            WHY FIXNEAR + HORIZONTAL 3-STEP JOURNEY
        ====================================== */}
        <section className="ab-wave-4 relative z-10 border-y border-[#E2DFD7] bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            {/* TOP: WHY FIXNEAR 3-COLUMN FEATURE STRIP */}
            <div className="mb-16">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#0D3B38]/20 bg-[#F1F6F4] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[1.6px] text-[#0D3B38]">
                  <Wrench size={13} className="text-[#D97706]" />
                  Why FixNear
                </div>

                <h2 className="text-3xl font-extrabold leading-[1.18] tracking-tight text-[#141413] sm:text-4xl">
                  Designed for{" "}
                  <span className="text-[#0D3B38]">Everyday Repairs.</span>
                </h2>

                <p className="mt-3 text-sm font-medium leading-7 text-[#71717A] sm:text-base">
                  From discovering a repair professional to connecting with a
                  mechanic, FixNear focuses on making the repair discovery
                  experience straightforward.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
                {whyFixNearItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="group rounded-2xl border border-[#E2DFD7] bg-[#FAF9F6] p-5 transition-all duration-250 hover:-translate-y-1 hover:border-[#0D3B38]/35 hover:bg-white hover:shadow-md"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 ${item.accent}`}
                        >
                          <Icon size={19} />
                        </div>
                        <CheckCircle2
                          size={17}
                          className="text-emerald-600 transition-transform duration-200 group-hover:scale-110"
                        />
                      </div>

                      <strong className="block text-base font-extrabold text-[#141413]">
                        {item.title}
                      </strong>
                      <p className="mt-1.5 text-xs font-medium leading-6 text-[#71717A] sm:text-sm">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* BOTTOM: HORIZONTAL 3-STEP REPAIR JOURNEY */}
            <div className="rounded-[32px] border border-[#E2DFD7] bg-gradient-to-br from-[#F1F6F4] via-[#FAF9F6] to-[#F5F1E8] p-6 sm:p-10">
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-extrabold text-[#141413] sm:text-2xl">
                    Your Repair Journey
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#71717A] sm:text-sm">
                    Three straightforward steps from issue to doorstep fix
                  </p>
                </div>

                <span className="rounded-full border border-[#EAB308]/50 bg-amber-50 px-3.5 py-1.5 text-xs font-extrabold text-[#92400E]">
                  3 Easy Steps
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {journeySteps.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.step}
                      className="group relative rounded-3xl border border-[#E2DFD7] bg-white p-6 shadow-[0_10px_28px_rgba(13,59,56,0.04)] transition-all duration-250 hover:-translate-y-1.5 hover:border-[#0D3B38]/40 hover:shadow-[0_18px_40px_rgba(13,59,56,0.09)]"
                    >
                      <div className="mb-5 flex items-center justify-between">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-xs transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 ${item.badge}`}
                        >
                          <Icon size={20} />
                        </div>

                        <span className="font-mono text-sm font-extrabold text-[#71717A] transition-colors group-hover:text-[#0D3B38]">
                          STEP {item.step}
                        </span>
                      </div>

                      <strong className="block text-lg font-extrabold text-[#141413]">
                        {item.title}
                      </strong>
                      <small className="mt-0.5 block text-xs font-bold text-[#D97706]">
                        {item.desc}
                      </small>
                      <p className="mt-3 text-xs font-medium leading-6 text-[#71717A]">
                        {item.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* =====================================
            BOTTOM CALL TO ACTION CARD
        ====================================== */}
        <section className="relative z-10 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[32px] border border-[#EAB308]/35 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] px-6 py-12 text-center text-white shadow-[0_24px_55px_rgba(13,59,56,0.24)] sm:px-12 sm:py-16">
              <div className="ab-ring-spin pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full border-[2px] border-dashed border-[#EAB308]/20" />
              <div className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full border-[28px] border-[#EAB308]/10" />
              <div className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rounded-full border-[28px] border-[#EAB308]/10" />

              <div className="relative z-10 mx-auto max-w-2xl">
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                  Need a Repair?{" "}
                  <span className="text-[#EAB308]">Start Here.</span>
                </h2>

                <p className="mx-auto mt-4 max-w-xl text-sm font-medium leading-7 text-white/80 sm:text-base">
                  Explore FixNear and discover a convenient way to find nearby
                  appliance repair professionals.
                </p>

                <div className="mt-8">
                  <Link
                    to="/"
                    className="ab-shine group relative inline-flex items-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#D97706] via-[#EAB308] to-[#FACC15] px-7 py-4 text-sm font-extrabold text-[#141413] shadow-[0_12px_28px_rgba(234,179,8,0.32)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-95"
                  >
                    <span>Get Started</span>
                    <ArrowRight
                      size={18}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};
