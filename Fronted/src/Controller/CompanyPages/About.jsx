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
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

export const About = () => {
  const navigate = useNavigate();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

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
          50% { transform: translateY(-9px); }
        }

        @keyframes abFloatDelayed {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }

        @keyframes abBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .ab-wave-1 { opacity: 0; animation: abWaveUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.05s forwards; }
        .ab-wave-2 { opacity: 0; animation: abWaveUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.14s forwards; }
        .ab-wave-3 { opacity: 0; animation: abWaveUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.22s forwards; }

        .ab-float-1 { animation: abFloatSlow 5s ease-in-out infinite; }
        .ab-float-2 { animation: abFloatDelayed 5.5s ease-in-out 1.4s infinite; }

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
            rgba(255, 255, 255, 0.45),
            transparent
          );
          animation: abBtnShine 3.2s infinite;
        }
      `}</style>

      <div
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-b from-[#eef4fc] via-[#f8fafd] to-white text-slate-800"
      >
        <NavBar />

        {/* Ambient Background Glow Orbs */}
        <div className="pointer-events-none fixed -left-28 top-32 h-96 w-96 rounded-full bg-blue-300/20 blur-3xl" />
        <div className="pointer-events-none fixed -right-28 top-60 h-96 w-96 rounded-full bg-sky-300/20 blur-3xl" />

        {/* =====================================
            BACK BUTTON BAR
        ====================================== */}
        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="group inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-700 shadow-2xs transition-all duration-200 hover:-translate-x-1 hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700 active:scale-95 sm:text-sm"
          >
            <ArrowLeft
              size={16}
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            Back
          </button>
        </div>

        {/* =====================================
            HERO SECTION
        ====================================== */}
        <section className="relative z-10 py-14 sm:py-20 lg:py-24">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
            {/* LEFT CONTENT (7 COLS) */}
            <div className="ab-wave-1 lg:col-span-7">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200/90 bg-white px-4 py-1.5 shadow-2xs">
                <Sparkles
                  size={14}
                  className="animate-spin text-blue-600"
                  style={{ animationDuration: "6s" }}
                />
                <span className="text-[11px] font-extrabold uppercase tracking-[1.6px] text-blue-700">
                  About FixNear
                </span>
              </div>

              <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl lg:text-[58px]">
                Repairs Made
                <br />
                <span className="bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-600 bg-clip-text text-transparent">
                  Simple & Nearby.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base font-medium leading-8 text-slate-600 sm:text-[17px]">
                FixNear helps you discover nearby repair professionals for your
                home appliances. Finding the right mechanic for your repair
                needs becomes easier, faster and more convenient.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/"
                  className="ab-shine group relative inline-flex items-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(37,99,235,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_35px_rgba(37,99,235,0.36)] active:scale-95"
                >
                  <span>Explore FixNear</span>
                  <ArrowRight
                    size={17}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/90 bg-white px-6 py-3.5 text-sm font-extrabold text-slate-700 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700 active:scale-95"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            {/* RIGHT VISUAL SHOWCASE (5 COLS) */}
            <div className="ab-wave-2 relative flex min-h-[360px] items-center justify-center sm:min-h-[410px] lg:col-span-5">
              {/* Outer Soft Halo Circle */}
              <div className="relative flex h-72 w-72 items-center justify-center rounded-full border border-blue-200/70 bg-gradient-to-br from-blue-100/80 via-sky-100/60 to-indigo-100/60 shadow-inner sm:h-84 sm:w-84">
                <div className="absolute inset-4 rounded-full border border-dashed border-blue-300/60" />

                {/* Central Rotated Emblem Card */}
                <div className="group flex h-44 w-44 -rotate-6 items-center justify-center rounded-[34px] bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 text-white shadow-[0_25px_55px_rgba(37,99,235,0.34)] transition-transform duration-500 hover:rotate-0 hover:scale-105 sm:h-52 sm:w-52">
                  <Wrench size={86} strokeWidth={1.6} />
                </div>
              </div>

              {/* Floating Card 1: Nearby Mechanics */}
              <div className="ab-float-1 absolute right-0 top-6 flex items-center gap-3 rounded-2xl border border-blue-100 bg-white/95 px-4 py-3.5 shadow-[0_15px_35px_rgba(15,23,42,0.08)] backdrop-blur-md sm:-right-2 sm:top-9">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <MapPin size={20} />
                </div>
                <div>
                  <strong className="block text-xs font-extrabold text-slate-900 sm:text-sm">
                    Nearby Mechanics
                  </strong>
                  <small className="text-[11px] font-medium text-slate-500">
                    Find repair professionals
                  </small>
                </div>
              </div>

              {/* Floating Card 2: Convenient Repairs */}
              <div className="ab-float-2 absolute bottom-6 left-0 flex items-center gap-3 rounded-2xl border border-sky-100 bg-white/95 px-4 py-3.5 shadow-[0_15px_35px_rgba(15,23,42,0.08)] backdrop-blur-md sm:-left-2 sm:bottom-9">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <strong className="block text-xs font-extrabold text-slate-900 sm:text-sm">
                    Convenient Repairs
                  </strong>
                  <small className="text-[11px] font-medium text-slate-500">
                    Connect with professionals
                  </small>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================
            WHAT IS FIXNEAR (MISSION / VISION / APPROACH)
        ====================================== */}
        <section className="ab-wave-3 relative z-10 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-sky-200/80 bg-sky-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[1.5px] text-sky-700">
                <Compass size={13} />
                Our Purpose
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                What is{" "}
                <span className="bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-transparent">
                  FixNear?
                </span>
              </h2>

              <p className="mt-4 text-sm font-medium leading-7 text-slate-500 sm:text-base">
                FixNear is a repair discovery platform designed to make finding
                appliance repair services more convenient. We aim to connect
                customers with nearby mechanics through a simple and accessible
                experience.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {/* OUR MISSION */}
              <div className="group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-[0_20px_45px_rgba(37,99,235,0.1)]">
                <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-blue-600 to-sky-400 opacity-80 transition-opacity group-hover:opacity-100" />

                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white">
                  <Target size={26} />
                </div>

                <h3 className="text-xl font-extrabold text-slate-900">
                  Our Mission
                </h3>

                <p className="mt-3 text-sm font-medium leading-7 text-slate-500">
                  To simplify the process of finding nearby appliance repair
                  professionals and make repair services more accessible to
                  customers.
                </p>
              </div>

              {/* OUR VISION */}
              <div className="group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:border-sky-300 hover:shadow-[0_20px_45px_rgba(2,132,199,0.1)]">
                <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-sky-500 to-indigo-500 opacity-80 transition-opacity group-hover:opacity-100" />

                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-sky-500 group-hover:text-white">
                  <Sparkles size={26} />
                </div>

                <h3 className="text-xl font-extrabold text-slate-900">
                  Our Vision
                </h3>

                <p className="mt-3 text-sm font-medium leading-7 text-slate-500">
                  To build a convenient platform where customers can discover
                  repair professionals and connect with the right service
                  providers.
                </p>
              </div>

              {/* OUR APPROACH */}
              <div className="group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-300 hover:shadow-[0_20px_45px_rgba(79,70,229,0.1)]">
                <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-indigo-600 to-blue-500 opacity-80 transition-opacity group-hover:opacity-100" />

                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white">
                  <HeartHandshake size={26} />
                </div>

                <h3 className="text-xl font-extrabold text-slate-900">
                  Our Approach
                </h3>

                <p className="mt-3 text-sm font-medium leading-7 text-slate-500">
                  We focus on simplicity, accessibility and connecting people
                  with repair professionals in their nearby areas.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================
            FEATURES & YOUR REPAIR JOURNEY SECTION
        ====================================== */}
        <section className="relative z-10 border-y border-slate-200/70 bg-white py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
            {/* LEFT FEATURE LIST (6 COLS) */}
            <div className="lg:col-span-6">
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[1.5px] text-blue-700">
                <Wrench size={13} />
                Why FixNear
              </div>

              <h2 className="text-3xl font-extrabold leading-[1.18] tracking-tight text-slate-900 sm:text-4xl">
                Designed for
                <br />
                <span className="bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-transparent">
                  Everyday Repairs.
                </span>
              </h2>

              <p className="mt-4 text-sm font-medium leading-7 text-slate-500 sm:text-base">
                From discovering a repair professional to connecting with a
                mechanic, FixNear focuses on making the repair discovery
                experience straightforward.
              </p>

              <div className="mt-8 space-y-5">
                <div className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 p-4 transition hover:border-blue-200 hover:bg-blue-50/30">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                    <CheckCircle2 size={17} />
                  </div>
                  <div>
                    <strong className="block text-sm font-extrabold text-slate-900 sm:text-base">
                      Discover Nearby Mechanics
                    </strong>
                    <p className="mt-1 text-xs font-medium leading-6 text-slate-500 sm:text-sm">
                      Explore repair professionals around your location.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 p-4 transition hover:border-sky-200 hover:bg-sky-50/30">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
                    <CheckCircle2 size={17} />
                  </div>
                  <div>
                    <strong className="block text-sm font-extrabold text-slate-900 sm:text-base">
                      Appliance-Based Discovery
                    </strong>
                    <p className="mt-1 text-xs font-medium leading-6 text-slate-500 sm:text-sm">
                      Find professionals according to repair requirements.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/30">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                    <CheckCircle2 size={17} />
                  </div>
                  <div>
                    <strong className="block text-sm font-extrabold text-slate-900 sm:text-base">
                      Connect & Communicate
                    </strong>
                    <p className="mt-1 text-xs font-medium leading-6 text-slate-500 sm:text-sm">
                      Get in touch with mechanics for your repair needs.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT VISUAL CARD: YOUR REPAIR JOURNEY (6 COLS) */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-[32px] border border-blue-100 bg-gradient-to-br from-[#eef4fc] via-sky-50/80 to-indigo-50/70 p-6 sm:p-10">
                <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-blue-300/20 blur-2xl" />

                <div className="relative mx-auto max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_20px_50px_rgba(37,99,235,0.08)] sm:p-7">
                  <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Your Repair Journey
                    </h3>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-extrabold text-blue-700">
                      3 Easy Steps
                    </span>
                  </div>

                  <div className="space-y-4">
                    {/* STEP 1 */}
                    <div className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:border-blue-200 hover:bg-blue-50/40">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                        <MapPin size={20} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <strong className="block text-sm font-extrabold text-slate-900">
                          1. Discover
                        </strong>
                        <small className="text-xs font-medium text-slate-500">
                          Find nearby professionals
                        </small>
                      </div>
                    </div>

                    {/* STEP 2 */}
                    <div className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:border-sky-200 hover:bg-sky-50/40">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-white shadow-xs">
                        <Wrench size={20} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <strong className="block text-sm font-extrabold text-slate-900">
                          2. Choose
                        </strong>
                        <small className="text-xs font-medium text-slate-500">
                          Select a suitable mechanic
                        </small>
                      </div>
                    </div>

                    {/* STEP 3 */}
                    <div className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:border-indigo-200 hover:bg-indigo-50/40">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                        <Clock size={20} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <strong className="block text-sm font-extrabold text-slate-900">
                          3. Connect
                        </strong>
                        <small className="text-xs font-medium text-slate-500">
                          Discuss your repair requirements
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
            BOTTOM CALL TO ACTION BANNER
        ====================================== */}
        <section className="relative z-10 overflow-hidden bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 py-16 text-center text-white sm:py-20">
          <div className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full border-[32px] border-white/[0.08]" />
          <div className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rounded-full border-[32px] border-white/[0.08]" />

          <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Need a Repair? Start Here.
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm font-medium leading-7 text-blue-100 sm:text-base">
              Explore FixNear and discover a convenient way to find nearby
              appliance repair professionals.
            </p>

            <div className="mt-8">
              <Link
                to="/"
                className="ab-shine group relative inline-flex items-center gap-2.5 overflow-hidden rounded-2xl bg-white px-7 py-4 text-sm font-extrabold text-blue-700 shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-2xl active:scale-95"
              >
                <span>Get Started</span>
                <ArrowRight
                  size={18}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};
