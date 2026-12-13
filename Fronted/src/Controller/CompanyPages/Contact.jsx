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

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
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
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        @keyframes ctWaveUp {
          0% {
            opacity: 0;
            transform: translateY(20px) scale(0.985);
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

        .ct-wave-1 { opacity: 0; animation: ctWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.05s forwards; }
        .ct-wave-2 { opacity: 0; animation: ctWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.14s forwards; }
        .ct-wave-3 { opacity: 0; animation: ctWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.22s forwards; }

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
            rgba(255, 255, 255, 0.45),
            transparent
          );
          animation: ctBtnShine 3.2s infinite;
        }
      `}</style>

      <div
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-b from-[#eef4fc] via-[#f8fafd] to-white text-slate-800"
      >
        <NavBar />

        {/* Ambient Background Glow Orbs */}
        <div className="pointer-events-none fixed -left-28 top-32 h-96 w-96 rounded-full bg-blue-300/20 blur-3xl" />
        <div className="pointer-events-none fixed -right-28 top-64 h-96 w-96 rounded-full bg-sky-300/20 blur-3xl" />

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
        <section className="ct-wave-1 relative z-10 py-14 text-center sm:py-18">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200/90 bg-white px-4 py-1.5 shadow-2xs">
              <Sparkles
                size={14}
                className="animate-spin text-blue-600"
                style={{ animationDuration: "6s" }}
              />
              <span className="text-[11px] font-extrabold uppercase tracking-[1.6px] text-blue-700">
                Contact FixNear
              </span>
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.14] tracking-tight text-slate-900 sm:text-5xl lg:text-[56px]">
              Let's Start a{" "}
              <span className="bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-600 bg-clip-text text-transparent">
                Conversation.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm font-medium leading-7 text-slate-600 sm:text-base">
              Have a question, suggestion or need help? We would love to hear
              from you. Connect with the FixNear team.
            </p>
          </div>
        </section>

        {/* =====================================
            MAIN CONTENT CONTAINER
        ====================================== */}
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* 3-COLUMN CONTACT INFO CARDS */}
          <section className="ct-wave-2 mb-14 grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* EMAIL US */}
            <div className="group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-[0_18px_40px_rgba(37,99,235,0.1)]">
              <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-blue-600 to-sky-400 opacity-80 transition-opacity group-hover:opacity-100" />

              <div className="flex items-start gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white">
                  <Mail size={23} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Email Us
                  </h3>
                  <p className="mt-1 text-xs font-medium leading-5 text-slate-500">
                    For questions and general enquiries
                  </p>
                  <a
                    href="mailto:support@fixnear.com"
                    className="mt-2.5 inline-block break-all text-xs font-extrabold text-blue-600 transition hover:text-blue-700 hover:underline sm:text-sm"
                  >
                    support@fixnear.com
                  </a>
                </div>
              </div>
            </div>

            {/* NEED ASSISTANCE */}
            <div className="group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-sky-300 hover:shadow-[0_18px_40px_rgba(2,132,199,0.1)]">
              <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-sky-500 to-indigo-500 opacity-80 transition-opacity group-hover:opacity-100" />

              <div className="flex items-start gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-sky-500 group-hover:text-white">
                  <MessageCircle size={23} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Need Assistance?
                  </h3>
                  <p className="mt-1 text-xs font-medium leading-5 text-slate-500">
                    We are here to help with your queries
                  </p>
                  <a
                    href="mailto:support@fixnear.com"
                    className="mt-2.5 inline-flex items-center gap-1 text-xs font-extrabold text-sky-600 transition hover:text-sky-700 hover:underline sm:text-sm"
                  >
                    Get Support
                    <ArrowRight size={14} />
                  </a>
                </div>
              </div>
            </div>

            {/* SUPPORT HOURS */}
            <div className="group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-[0_18px_40px_rgba(79,70,229,0.1)]">
              <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-indigo-600 to-blue-500 opacity-80 transition-opacity group-hover:opacity-100" />

              <div className="flex items-start gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white">
                  <Clock size={23} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Support Hours
                  </h3>
                  <p className="mt-1 text-xs font-medium leading-5 text-slate-500">
                    Monday – Saturday
                  </p>
                  <p className="mt-1 text-xs font-extrabold text-indigo-600 sm:text-sm">
                    10:00 AM – 6:00 PM
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* =====================================
              CONTACT FORM & SUPPORT SHOWCASE
          ====================================== */}
          <section className="ct-wave-3 grid grid-cols-1 items-stretch gap-8 pb-20 lg:grid-cols-12">
            {/* LEFT SUPPORT CARD (5 COLS) */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-blue-200/60 bg-gradient-to-br from-blue-700 via-blue-600 to-sky-500 p-8 text-white shadow-[0_20px_50px_rgba(37,99,235,0.22)] sm:p-10 lg:col-span-5">
              {/* Decorative Rings */}
              <div className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full border-[28px] border-white/[0.08]" />
              <div className="pointer-events-none absolute -left-16 -top-16 h-44 w-44 rounded-full bg-sky-300/20 blur-2xl" />

              <div className="relative z-10">
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur-xs">
                  <Headphones size={28} />
                </div>

                <h2 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                  We are always
                  <br />
                  <span className="text-sky-200">happy to help.</span>
                </h2>

                <p className="mt-4 text-xs font-medium leading-7 text-blue-100 sm:text-sm">
                  Whether you have a question about finding mechanics, using
                  FixNear or sharing feedback, send us a message.
                </p>

                <div className="mt-8 space-y-5">
                  <div className="flex items-center gap-3.5 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20">
                      <Mail size={20} />
                    </div>
                    <div>
                      <strong className="block text-sm font-extrabold">
                        Email Support
                      </strong>
                      <small className="text-xs font-medium text-blue-100">
                        Reach us through email
                      </small>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20">
                      <HeartHandshake size={20} />
                    </div>
                    <div>
                      <strong className="block text-sm font-extrabold">
                        Customer First
                      </strong>
                      <small className="text-xs font-medium text-blue-100">
                        Your feedback matters to us
                      </small>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative z-10 mt-8 border-t border-white/20 pt-5">
                <p className="text-xs font-bold text-sky-100">
                  Typical response time: Within 24 business hours
                </p>
              </div>
            </div>

            {/* RIGHT MESSAGE FORM CARD (7 COLS) */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_15px_45px_rgba(15,23,42,0.05)] sm:p-10 lg:col-span-7">
              <div className="mb-7">
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px]">
                  Send Us a Message
                </h2>
                <p className="mt-2 text-xs font-medium leading-6 text-slate-500 sm:text-sm">
                  Fill in the details below and tell us how we can help.
                </p>
              </div>

              {submitted && (
                <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-xs font-bold text-emerald-800 sm:text-sm">
                  <CheckCircle2
                    size={18}
                    className="shrink-0 text-emerald-600"
                  />
                  <span>
                    Thank you! Your message has been sent to the FixNear team.
                  </span>
                </div>
              )}

              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-2 block text-xs font-extrabold text-slate-700"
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
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-900 outline-none transition-all placeholder:font-medium placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block text-xs font-extrabold text-slate-700"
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
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-900 outline-none transition-all placeholder:font-medium placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="mb-2 block text-xs font-extrabold text-slate-700"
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
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-900 outline-none transition-all placeholder:font-medium placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-2 block text-xs font-extrabold text-slate-700"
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
                    className="min-h-[145px] w-full resize-y rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm font-semibold text-slate-900 outline-none transition-all placeholder:font-medium placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <button
                  type="submit"
                  className="ct-shine group relative flex h-13 w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(37,99,235,0.26)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_35px_rgba(37,99,235,0.34)] active:scale-95"
                >
                  <span>Send Message</span>
                  <Send
                    size={17}
                    className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </button>
              </form>
            </div>
          </section>
        </div>

        {/* =====================================
            BOTTOM CTA BAR
        ====================================== */}
        <section className="relative z-10 border-t border-slate-200/80 bg-white py-7">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold text-slate-500 sm:text-sm">
              Need to find a repair professional?
            </p>

            <Link
              to="/"
              className="group inline-flex items-center gap-2 text-xs font-extrabold text-blue-600 transition hover:text-blue-700 sm:text-sm"
            >
              <span>Explore FixNear</span>
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
};
