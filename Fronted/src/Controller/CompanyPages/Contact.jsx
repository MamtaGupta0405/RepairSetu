import React, { useState } from "react";
import { NavBar } from "../Navbar/NavBar";
import toast from "react-hot-toast";

import {
  Mail,
  HeartHandshake,
  Clock,
  Send,
  MessageCircle,
  Headphones,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

export const Contact = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const quickTopics = [
    "General Enquiry",
    "Booking Assistance",
    "Mechanic Support",
    "Platform Feedback",
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleTopicSelect = (topic) => {
    setFormData((prev) => ({
      ...prev,
      subject: topic,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log(formData);
    setSubmitted(true);
    toast.success("Message received! Our team will get back to you soon.");
    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes ctWaveUp {
          0% {
            opacity: 0;
            transform: translateY(22px) scale(0.985);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes ctBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        @keyframes ctFloatOrb {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-10px) scale(1.04); }
        }

        @keyframes ctRingSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes ctSuccessPop {
          0% { opacity: 0; transform: translateY(-8px) scale(0.97); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }

        .ct-wave-1 { opacity: 0; animation: ctWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.05s forwards; }
        .ct-wave-2 { opacity: 0; animation: ctWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.14s forwards; }
        .ct-wave-3 { opacity: 0; animation: ctWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.22s forwards; }

        .ct-orb-float { animation: ctFloatOrb 6s ease-in-out infinite; }
        .ct-orb-float-delay { animation: ctFloatOrb 7s ease-in-out 1.8s infinite; }
        .ct-ring-spin { animation: ctRingSpin 28s linear infinite; }
        .ct-success-pop { animation: ctSuccessPop 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards; }

        .ct-shine::before {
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
          animation: ctBtnShine 3s infinite;
        }
      `}</style>

      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-b from-[#F1F6F4] via-[#FAF9F6] to-[#F5F1E8] text-[#141413]"
      >
        <NavBar />

        {/* Ambient Animated Teal & Gold Glow Orbs */}
        <div className="ct-orb-float pointer-events-none fixed -left-28 top-32 h-96 w-96 rounded-full bg-[#0D3B38]/[0.07] blur-3xl" />
        <div className="ct-orb-float-delay pointer-events-none fixed -right-28 top-64 h-96 w-96 rounded-full bg-[#EAB308]/[0.12] blur-3xl" />

        {/* =====================================
            TOP NAVIGATION BAR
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

          <span className="hidden items-center gap-2 rounded-full border border-[#E2DFD7] bg-white px-3.5 py-1.5 text-xs font-bold text-[#3F3F46] shadow-2xs sm:inline-flex">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            Support Desk Active
          </span>
        </div>

        {/* =====================================
            EDITORIAL SPLIT HEADER
        ====================================== */}
        <section className="ct-wave-1 relative z-10 pb-10 pt-10 sm:pb-12 sm:pt-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#0D3B38]/20 bg-white px-4 py-1.5 shadow-2xs">
                  <Sparkles
                    size={13}
                    className="animate-spin text-[#D97706]"
                    style={{ animationDuration: "6s" }}
                  />
                  <span className="text-[11px] font-extrabold uppercase tracking-[1.8px] text-[#0D3B38]">
                    Contact FixNear
                  </span>
                </div>

                <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-[#141413] sm:text-5xl lg:text-[54px]">
                  Let's Start a{" "}
                  <span className="text-[#0D3B38]">
                    Conversation<span className="text-[#EAB308]">.</span>
                  </span>
                </h1>
              </div>

              <p className="max-w-md text-sm font-medium leading-7 text-[#71717A] sm:text-base">
                Have a question, suggestion or need help? We would love to hear
                from you. Connect with the FixNear team.
              </p>
            </div>
          </div>
        </section>

        {/* =====================================
            MAIN CONTENT CONTAINER
        ====================================== */}
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* UNIFIED 3-CHANNEL CONTACT RIBBON */}
          <section className="ct-wave-2 mb-12 overflow-hidden rounded-3xl border border-[#E2DFD7] bg-white shadow-[0_12px_34px_rgba(13,59,56,0.06)]">
            <div className="grid grid-cols-1 divide-y divide-[#E2DFD7] md:grid-cols-3 md:divide-x md:divide-y-0">
              {/* CHANNEL 1: EMAIL US */}
              <div className="group flex items-start gap-4 p-6 transition-all duration-250 hover:bg-[#F1F6F4]/70">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308] shadow-xs transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6">
                  <Mail size={21} />
                </div>

                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-[1.6px] text-[#71717A]">
                    Direct Email
                  </span>
                  <h3 className="mt-0.5 text-base font-extrabold text-[#141413]">
                    Email Us
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                    For questions and general enquiries
                  </p>
                  <a
                    href="mailto:support@fixnear.com"
                    className="mt-2 inline-flex items-center gap-1 break-all text-xs font-extrabold text-[#0D3B38] transition hover:text-[#D97706] sm:text-sm"
                  >
                    support@fixnear.com
                    <ArrowUpRight
                      size={14}
                      className="text-[#D97706] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                </div>
              </div>

              {/* CHANNEL 2: NEED ASSISTANCE */}
              <div className="group flex items-start gap-4 p-6 transition-all duration-250 hover:bg-[#F1F6F4]/70">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-[#D97706] transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 group-hover:bg-[#EAB308] group-hover:text-[#141413]">
                  <MessageCircle size={21} />
                </div>

                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-[1.6px] text-[#71717A]">
                    Quick Help
                  </span>
                  <h3 className="mt-0.5 text-base font-extrabold text-[#141413]">
                    Need Assistance?
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                    We are here to help with your queries
                  </p>
                  <a
                    href="mailto:support@fixnear.com"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-[#D97706] transition hover:text-[#0D3B38] sm:text-sm"
                  >
                    Get Support
                    <ArrowRight
                      size={14}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </a>
                </div>
              </div>

              {/* CHANNEL 3: SUPPORT HOURS */}
              <div className="group flex items-start gap-4 p-6 transition-all duration-250 hover:bg-[#F1F6F4]/70">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-emerald-600 group-hover:text-white">
                  <Clock size={21} />
                </div>

                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-[1.6px] text-[#71717A]">
                    Availability
                  </span>
                  <h3 className="mt-0.5 text-base font-extrabold text-[#141413]">
                    Support Hours
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                    Monday – Saturday
                  </p>
                  <p className="mt-2 text-xs font-extrabold text-[#0D3B38] sm:text-sm">
                    10:00 AM – 6:00 PM
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* =====================================
              INTERACTIVE MESSAGE WORKSPACE (7 + 5 COLS)
          ====================================== */}
          <section className="ct-wave-3 grid grid-cols-1 items-stretch gap-8 pb-20 lg:grid-cols-12">
            {/* LEFT PRIMARY MESSAGE FORM (7 COLS) */}
            <div className="rounded-3xl border border-[#E2DFD7] bg-white p-7 shadow-[0_16px_45px_rgba(13,59,56,0.06)] transition-shadow duration-300 hover:shadow-[0_22px_55px_rgba(13,59,56,0.09)] sm:p-10 lg:col-span-7">
              <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-[#E2DFD7] pb-5">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-[#141413] sm:text-[28px]">
                    Send Us a Message
                  </h2>
                  <p className="mt-1.5 text-xs font-medium leading-6 text-[#71717A] sm:text-sm">
                    Fill in the details below and tell us how we can help.
                  </p>
                </div>

                <span className="rounded-full border border-[#0D3B38]/15 bg-[#F1F6F4] px-3 py-1 text-[11px] font-extrabold text-[#0D3B38]">
                  24h Reply
                </span>
              </div>

              {submitted && (
                <div className="ct-success-pop mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-xs font-bold text-emerald-800 sm:text-sm">
                  <CheckCircle2
                    size={18}
                    className="shrink-0 text-emerald-600"
                  />
                  <span>
                    Thank you! Your message has been sent to the FixNear team.
                  </span>
                </div>
              )}

              {/* Quick Topic Pills */}
              <div className="mb-5">
                <span className="mb-2 block text-[11px] font-extrabold uppercase tracking-wider text-[#71717A]">
                  Quick Topic Select
                </span>
                <div className="flex flex-wrap gap-2">
                  {quickTopics.map((topic) => {
                    const active = formData.subject === topic;
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => handleTopicSelect(topic)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all duration-200 active:scale-95 ${
                          active
                            ? "-translate-y-0.5 border-[#0D3B38] bg-[#0D3B38] text-[#EAB308] shadow-xs"
                            : "border-[#E2DFD7] bg-[#FAF9F6] text-[#3F3F46] hover:-translate-y-0.5 hover:border-[#0D3B38]/40 hover:bg-white"
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </div>

              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-2 block text-xs font-extrabold text-[#141413]"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="h-12 w-full rounded-2xl border border-[#E2DFD7] bg-[#FAF9F6] px-4 text-sm font-semibold text-[#141413] outline-none transition-all duration-200 placeholder:font-medium placeholder:text-[#71717A] focus:-translate-y-0.5 focus:border-[#0D3B38] focus:bg-white focus:shadow-xs focus:ring-4 focus:ring-[#0D3B38]/10"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block text-xs font-extrabold text-[#141413]"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="h-12 w-full rounded-2xl border border-[#E2DFD7] bg-[#FAF9F6] px-4 text-sm font-semibold text-[#141413] outline-none transition-all duration-200 placeholder:font-medium placeholder:text-[#71717A] focus:-translate-y-0.5 focus:border-[#0D3B38] focus:bg-white focus:shadow-xs focus:ring-4 focus:ring-[#0D3B38]/10"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="mb-2 block text-xs font-extrabold text-[#141413]"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    placeholder="What is this regarding?"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="h-12 w-full rounded-2xl border border-[#E2DFD7] bg-[#FAF9F6] px-4 text-sm font-semibold text-[#141413] outline-none transition-all duration-200 placeholder:font-medium placeholder:text-[#71717A] focus:-translate-y-0.5 focus:border-[#0D3B38] focus:bg-white focus:shadow-xs focus:ring-4 focus:ring-[#0D3B38]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-2 block text-xs font-extrabold text-[#141413]"
                  >
                    Your Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    placeholder="Write your message here..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                    className="min-h-[145px] w-full resize-y rounded-2xl border border-[#E2DFD7] bg-[#FAF9F6] p-4 text-sm font-semibold text-[#141413] outline-none transition-all duration-200 placeholder:font-medium placeholder:text-[#71717A] focus:-translate-y-0.5 focus:border-[#0D3B38] focus:bg-white focus:shadow-xs focus:ring-4 focus:ring-[#0D3B38]/10"
                  />
                </div>

                <button
                  type="submit"
                  className="ct-shine group relative flex h-13 w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-6 text-sm font-extrabold text-white shadow-[0_14px_30px_rgba(13,59,56,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-95"
                >
                  <span>Send Message</span>
                  <Send
                    size={17}
                    className="text-[#EAB308] transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </button>
              </form>
            </div>

            {/* RIGHT DARK FOREST TEAL SUPPORT CONCIERGE CARD (5 COLS) */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#EAB308]/35 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] p-8 text-white shadow-[0_24px_55px_rgba(13,59,56,0.24)] sm:p-10 lg:col-span-5">
              {/* Architectural Grid Overlay */}
              <div
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
                  backgroundSize: "34px 34px",
                }}
              />
              {/* Animated Decorative Dashed Ring */}
              <div className="ct-ring-spin pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full border-[2px] border-dashed border-[#EAB308]/25" />
              <div className="pointer-events-none absolute -bottom-16 -right-12 h-48 w-48 rounded-full border-[22px] border-[#EAB308]/10" />

              <div className="relative z-10">
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAB308] text-[#141413] shadow-md transition-transform duration-300 hover:scale-105 hover:rotate-6">
                  <Headphones size={27} strokeWidth={2.3} />
                </div>

                <h2 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                  We are always
                  <br />
                  <span className="text-[#EAB308]">happy to help.</span>
                </h2>

                <p className="mt-4 text-xs font-medium leading-7 text-white/75 sm:text-sm">
                  Whether you have a question about finding mechanics, using
                  FixNear or sharing feedback, send us a message.
                </p>

                <div className="mt-8 space-y-4">
                  <div className="group flex items-center gap-3.5 rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EAB308]/40 hover:bg-white/[0.11]">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAB308]/20 text-[#EAB308] transition-transform duration-200 group-hover:scale-110">
                      <Mail size={20} />
                    </div>
                    <div>
                      <strong className="block text-sm font-extrabold text-white">
                        Email Support
                      </strong>
                      <small className="text-xs font-medium text-white/70">
                        Reach us through email
                      </small>
                    </div>
                  </div>

                  <div className="group flex items-center gap-3.5 rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400/40 hover:bg-white/[0.11]">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300 transition-transform duration-200 group-hover:scale-110">
                      <HeartHandshake size={20} />
                    </div>
                    <div>
                      <strong className="block text-sm font-extrabold text-white">
                        Customer First
                      </strong>
                      <small className="text-xs font-medium text-white/70">
                        Your feedback matters to us
                      </small>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative z-10 mt-8 border-t border-white/15 pt-5">
                <p className="text-xs font-bold text-[#EAB308]">
                  Typical response time: Within 24 business hours
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* =====================================
            BOTTOM DISCOVERY BAR
        ====================================== */}
        <section className="relative z-10 border-t border-[#E2DFD7] bg-white py-7">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold text-[#71717A] sm:text-sm">
              Need to find a repair professional?
            </p>

            <Link
              to="/"
              className="group inline-flex items-center gap-2 rounded-xl border border-[#0D3B38]/20 bg-[#F1F6F4] px-4 py-2 text-xs font-extrabold text-[#0D3B38] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white sm:text-sm"
            >
              <span>Explore FixNear</span>
              <ArrowRight
                size={16}
                className="text-[#D97706] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#EAB308]"
              />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
};
