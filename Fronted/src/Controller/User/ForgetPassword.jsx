import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { ForgotPasswordThunk } from "../../Store/User/userApi";
import toast from "react-hot-toast";

// Builds a real toothed gear outline as an SVG path
const makeGear = (cx, cy, teeth, rOut, rIn) => {
  const step = (Math.PI * 2) / teeth;
  const pt = (a, r) =>
    `${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`;
  let d = "";
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    d += `${i === 0 ? "M" : "L"}${pt(a, rIn)} `;
    d += `L${pt(a + step * 0.15, rIn)} `;
    d += `L${pt(a + step * 0.27, rOut)} `;
    d += `L${pt(a + step * 0.53, rOut)} `;
    d += `L${pt(a + step * 0.65, rIn)} `;
  }
  return d + "Z";
};

const GEAR_BIG = makeGear(110, 130, 16, 108, 92);
const GEAR_SMALL = makeGear(272, 130, 10, 70, 54);
const GEAR_TINY = makeGear(420, 150, 8, 44, 32);

const GearTrain = () => (
  <svg
    className="ed-train"
    viewBox="0 0 480 260"
    fill="none"
    strokeWidth="1.35"
    strokeLinejoin="round"
  >
    <g className="ed-g ed-ga" stroke="rgba(13, 59, 56, 0.22)">
      <path d={GEAR_BIG} />
      <circle cx="110" cy="130" r="70" />
      <circle cx="110" cy="130" r="14" stroke="rgba(217, 119, 6, 0.45)" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <line
          key={a}
          x1="110"
          y1="130"
          x2={110 + Math.cos((a * Math.PI) / 180) * 70}
          y2={130 + Math.sin((a * Math.PI) / 180) * 70}
        />
      ))}
    </g>
    <g className="ed-g ed-gb" stroke="rgba(217, 119, 6, 0.34)">
      <path d={GEAR_SMALL} />
      <circle cx="272" cy="130" r="38" />
      <circle cx="272" cy="130" r="10" stroke="rgba(13, 59, 56, 0.4)" />
      {[0, 72, 144, 216, 288].map((a) => (
        <line
          key={a}
          x1="272"
          y1="130"
          x2={272 + Math.cos((a * Math.PI) / 180) * 38}
          y2={130 + Math.sin((a * Math.PI) / 180) * 38}
        />
      ))}
    </g>
    <g className="ed-g ed-gc" stroke="rgba(13, 59, 56, 0.26)">
      <path d={GEAR_TINY} />
      <circle cx="420" cy="150" r="20" />
      <circle cx="420" cy="150" r="6" stroke="rgba(217, 119, 6, 0.5)" />
    </g>
  </svg>
);

export const ForgetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const { loading } = useSelector((state) => state.userReducer);

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  // Soft glow that follows the cursor across the page
  const handleMove = (e) => {
    e.currentTarget.style.setProperty("--mx", `${e.clientX}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY}px`);
  };

  // SEND RESET OTP
  const handleSubmit = async (e) => {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      toast.error("Please enter your email address");
      return;
    }

    if (!isEmailValid) {
      toast.error("Please enter a valid email address");
      return;
    }

    try {
      const result = await dispatch(
        ForgotPasswordThunk({
          email: normalizedEmail,
        }),
      ).unwrap();

      toast.success(result.message || "Password reset OTP request submitted!");

      navigate("/reset-password", {
        state: { email: normalizedEmail },
      });
    } catch (error) {
      toast.error(
        error?.message || "Unable to process request. Please try again.",
      );
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        .ed-root, .ed-root * { box-sizing: border-box; }

        .ed-root {
          --teal: #0D3B38;
          --teal-mid: #134E4A;
          --ink: #141413;
          --steel: #3F3F46;
          --muted: #71717A;
          --line: #E2DFD7;
          --gold: #D97706;
          --gold-bright: #EAB308;
          --paper: #FAF9F6;
          --emerald: #10B981;

          min-height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          font-family: 'Sora', sans-serif;
          color: var(--steel);
          background: radial-gradient(circle at 80% 12%, #F1F6F4 0%, #FAF9F6 48%, #F6F3EB 100%);
          position: relative;
          overflow: hidden;
        }

        /* Ambient Gold & Teal Cursor Spotlight */
        .ed-root::before {
          content: "";
          position: fixed;
          inset: 0;
          background: radial-gradient(
            480px circle at var(--mx, 50%) var(--my, 35%),
            rgba(234, 179, 8, 0.14),
            rgba(13, 59, 56, 0.05) 45%,
            transparent 70%
          );
          pointer-events: none;
          z-index: 0;
        }

        /* Architectural Micro Grid Dots */
        .ed-dots {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(13, 59, 56, 0.13) 1px, transparent 1px);
          background-size: 26px 26px;
          mask-image: radial-gradient(ellipse at center, #000 15%, transparent 78%);
          -webkit-mask-image: radial-gradient(ellipse at center, #000 15%, transparent 78%);
          pointer-events: none;
        }

        /* ---------- Giant Watermark ---------- */
        .ed-mark {
          position: absolute;
          top: 48%;
          left: 50%;
          transform: translate(-50%, -54%);
          font-size: clamp(120px, 23vw, 330px);
          font-weight: 800;
          letter-spacing: -0.06em;
          line-height: 1;
          color: transparent;
          -webkit-text-stroke: 1.5px rgba(13, 59, 56, 0.085);
          white-space: nowrap;
          pointer-events: none;
          user-select: none;
          animation: markIn 1.6s cubic-bezier(0.22, 1, 0.36, 1) both,
                     markFloat 14s ease-in-out 1.6s infinite alternate;
        }

        @keyframes markIn {
          from { opacity: 0; letter-spacing: 0.12em; }
          to   { opacity: 1; letter-spacing: -0.06em; }
        }

        @keyframes markFloat {
          from { transform: translate(-50%, -54%); }
          to   { transform: translate(-47%, -51%); }
        }

        /* ---------- Mechanical Gears ---------- */
        .ed-train {
          position: absolute;
          bottom: -145px;
          left: 50%;
          width: 900px;
          max-width: 145vw;
          transform: translateX(-50%);
          pointer-events: none;
          filter: drop-shadow(0 6px 18px rgba(13, 59, 56, 0.06));
        }

        .ed-g { transform-box: fill-box; transform-origin: center; }
        .ed-ga { animation: cw 48s linear infinite; }
        .ed-gb { animation: ccw 30s linear infinite; }
        .ed-gc { animation: cw 19s linear infinite; }

        @keyframes cw  { to { transform: rotate(360deg); } }
        @keyframes ccw { to { transform: rotate(-360deg); } }

        /* ---------- Nav ---------- */
        .ed-nav {
          position: relative;
          z-index: 3;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 24px 44px;
          animation: navIn 0.85s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes navIn {
          from { opacity: 0; transform: translateY(-20px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .ed-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 21px;
          font-weight: 800;
          letter-spacing: -0.5px;
          color: var(--ink);
        }

        .ed-brand-ico {
          position: relative;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: var(--teal);
          border: 1.5px solid rgba(234, 179, 8, 0.45);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 20px rgba(13, 59, 56, 0.22);
        }

        .ed-brand-ico::after {
          content: "";
          position: absolute;
          inset: -6px;
          border-radius: 50%;
          border: 1.5px solid rgba(234, 179, 8, 0.65);
          animation: ring 3s ease-out infinite;
        }

        @keyframes ring {
          0%   { transform: scale(0.9); opacity: 0.9; }
          100% { transform: scale(1.38); opacity: 0; }
        }

        .ed-brand-ico svg { animation: wrench 4.2s ease-in-out infinite; }

        @keyframes wrench {
          0%, 100% { transform: rotate(0); }
          20%      { transform: rotate(-14deg); }
          45%      { transform: rotate(10deg); }
          70%      { transform: rotate(-4deg); }
        }

        .ed-brand b {
          color: var(--teal);
          position: relative;
        }

        .ed-brand b::after {
          content: ".";
          color: var(--gold-bright);
        }

        .ed-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 999px;
          border: 1px solid rgba(13, 59, 56, 0.18);
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(10px);
          font-size: 13px;
          font-weight: 600;
          color: var(--teal);
          text-decoration: none;
          box-shadow: 0 4px 14px rgba(13, 59, 56, 0.06);
          transition: all 0.32s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .ed-back svg { transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }

        .ed-back:hover {
          background: var(--teal);
          color: #FFFFFF;
          border-color: var(--teal);
          box-shadow: 0 10px 24px rgba(13, 59, 56, 0.22);
        }

        .ed-back:hover svg {
          transform: translateX(-4px);
          stroke: var(--gold-bright);
        }

        /* ---------- Main Stage & Luxury Glass Frame ---------- */
        .ed-main {
          position: relative;
          z-index: 2;
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 10px 24px 82px;
        }

        .ed-form-wrap {
          width: 100%;
          max-width: 475px;
          padding: 40px 40px 34px;
          border-radius: 30px;
          background: rgba(255, 255, 255, 0.88);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1.5px solid rgba(255, 255, 255, 0.95);
          box-shadow:
            0 28px 65px -16px rgba(13, 59, 56, 0.14),
            0 0 0 1px rgba(13, 59, 56, 0.07);
          animation: cardFloatIn 0.85s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes cardFloatIn {
          from { opacity: 0; transform: translateY(28px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        .ed-in {
          opacity: 0;
          animation: fadeUp 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .d1 { animation-delay: 0.18s; }
        .d2 { animation-delay: 0.3s; }
        .d3 { animation-delay: 0.42s; }
        .d4 { animation-delay: 0.54s; }
        .d5 { animation-delay: 0.66s; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* ---------- Orbiting Key Emblem ---------- */
        .fp-emblem-stage {
          position: relative;
          width: 78px;
          height: 78px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .fp-emblem-ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 1.5px dashed rgba(217, 119, 6, 0.55);
          animation: spinEmblem 14s linear infinite;
        }

        .fp-emblem-ring::after {
          content: "";
          position: absolute;
          top: -4px;
          left: 50%;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--emerald);
          box-shadow: 0 0 10px rgba(16, 185, 129, 0.8);
        }

        @keyframes spinEmblem {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        .fp-emblem-core {
          width: 56px;
          height: 56px;
          border-radius: 18px;
          background: linear-gradient(135deg, var(--teal) 0%, var(--teal-mid) 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.5);
          color: var(--gold-bright);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 12px 24px rgba(13, 59, 56, 0.25);
          animation: corePulse 3s ease-in-out infinite;
        }

        @keyframes corePulse {
          0%, 100% { transform: scale(1) rotate(0deg); }
          50%      { transform: scale(1.06) rotate(-5deg); }
        }

        /* ---------- 3-Step Recovery Progress ---------- */
        .fp-stepper {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 22px;
        }

        .fp-step-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 11px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          background: rgba(13, 59, 56, 0.05);
          color: var(--muted);
          border: 1px solid transparent;
        }

        .fp-step-pill.active {
          background: var(--teal);
          color: #FFFFFF;
          border-color: rgba(234, 179, 8, 0.55);
          box-shadow: 0 4px 12px rgba(13, 59, 56, 0.2);
        }

        .fp-step-pill.active::before {
          content: "";
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--gold-bright);
        }

        .fp-step-line {
          width: 16px;
          height: 1.5px;
          background: var(--line);
          border-radius: 2px;
        }

        /* Line-by-line Heading Reveal */
        .ed-h1 {
          margin: 0 0 10px;
          font-size: 40px;
          font-weight: 800;
          letter-spacing: -1.6px;
          line-height: 1.05;
          color: var(--ink);
        }

        .ed-line {
          display: block;
          overflow: hidden;
          padding-bottom: 3px;
        }

        .ed-line span {
          display: inline-block;
          transform: translateY(110%);
          animation: lineUp 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .ed-line.l1 span { animation-delay: 0.24s; }
        .ed-line.l2 span { animation-delay: 0.38s; }

        @keyframes lineUp { to { transform: translateY(0); } }

        .ed-line.l2 span {
          background: linear-gradient(100deg, #0D3B38 0%, #134E4A 38%, #D97706 55%, #EAB308 65%, #0D3B38 100%);
          background-size: 250% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: lineUp 0.95s cubic-bezier(0.22, 1, 0.36, 1) 0.38s forwards,
                     metal 5.5s linear 1.3s infinite;
        }

        @keyframes metal { to { background-position: 250% center; } }

        .ed-sub {
          margin: 0 0 28px;
          font-size: 13.5px;
          line-height: 1.65;
          color: var(--muted);
        }

        /* ---------- Architectural Underline Field ---------- */
        .ed-field {
          position: relative;
          margin-bottom: 28px;
        }

        .ed-input {
          width: 100%;
          height: 56px;
          padding: 22px 42px 4px 32px;
          font-family: inherit;
          font-size: 15px;
          font-weight: 500;
          color: var(--ink);
          background: transparent;
          border: none;
          border-bottom: 1.5px solid var(--line);
          border-radius: 0;
          outline: none;
          transition: border-color 0.3s ease;
        }

        .ed-input:hover { border-bottom-color: #B8B4A8; }

        .ed-input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 1000px #FFFFFF inset;
          -webkit-text-fill-color: var(--ink);
        }

        .ed-label {
          position: absolute;
          left: 32px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 14px;
          font-weight: 500;
          color: var(--muted);
          pointer-events: none;
          transform-origin: left;
          transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .ed-input:focus + .ed-label,
        .ed-input:not(:placeholder-shown) + .ed-label {
          top: 9px;
          transform: translateY(0);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          color: var(--teal);
        }

        .ed-ico {
          position: absolute;
          left: 0;
          top: 50%;
          margin-top: -9px;
          display: flex;
          color: #9CA3AF;
          pointer-events: none;
          transition: all 0.32s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .ed-field:focus-within .ed-ico {
          color: var(--teal);
          transform: scale(1.18) rotate(-6deg);
        }

        /* Animated Forest Teal + Gold Underline Draw */
        .ed-draw {
          position: absolute;
          left: 0;
          bottom: 0;
          height: 2px;
          width: 100%;
          background: linear-gradient(90deg, var(--teal) 0%, var(--gold-bright) 100%);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }

        .ed-field:focus-within .ed-draw { transform: scaleX(1); }

        .fp-valid-check {
          position: absolute;
          right: 4px;
          top: 50%;
          margin-top: -12px;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: rgba(16, 185, 129, 0.14);
          border: 1px solid rgba(16, 185, 129, 0.4);
          color: var(--emerald);
          display: flex;
          align-items: center;
          justify-content: center;
          animation: popCheck 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }

        @keyframes popCheck {
          from { opacity: 0; transform: scale(0.4); }
          to   { opacity: 1; transform: scale(1); }
        }

        /* ---------- Luxury Pill Button (Forest Teal -> Gold Sweep) ---------- */
        .ed-submit {
          position: relative;
          width: 100%;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 8px 0 30px;
          border: 1px solid rgba(234, 179, 8, 0.35);
          border-radius: 999px;
          background: linear-gradient(135deg, var(--teal) 0%, var(--teal-mid) 100%);
          color: #FFFFFF;
          font-family: inherit;
          font-size: 15px;
          font-weight: 700;
          letter-spacing: 0.3px;
          cursor: pointer;
          overflow: hidden;
          box-shadow: 0 18px 36px -12px rgba(13, 59, 56, 0.45);
          transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.35s ease,
                      border-color 0.35s ease;
        }

        /* Metallic Gold Fill Sweep on Hover */
        .ed-submit::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .ed-submit:hover::before { transform: translateX(0); }

        .ed-submit:hover {
          transform: translateY(-3px);
          border-color: var(--gold-bright);
          box-shadow: 0 22px 42px -12px rgba(217, 119, 6, 0.48);
          color: var(--ink);
        }

        .ed-submit:active { transform: translateY(0) scale(0.985); }
        .ed-submit:disabled { opacity: 0.85; cursor: not-allowed; transform: none; }

        .ed-submit > * { position: relative; z-index: 1; }

        .ed-submit-text { transition: color 0.3s ease; }

        .ed-circle {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: var(--gold-bright);
          color: var(--ink);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          transition: all 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .ed-submit:hover .ed-circle {
          background: var(--teal);
          color: var(--gold-bright);
          transform: rotate(-45deg) scale(1.06);
        }

        .ed-cog { animation: cw 1.2s linear infinite; }

        /* ---------- Footer Area ---------- */
        .ed-reg {
          margin-top: 24px;
          padding-top: 18px;
          border-top: 1px solid rgba(13, 59, 56, 0.08);
          text-align: center;
          font-size: 13.5px;
          color: var(--muted);
        }

        .ed-reg a {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--teal);
          font-weight: 700;
          text-decoration: none;
          padding: 6px 14px;
          border-radius: 999px;
          transition: all 0.25s ease;
        }

        .ed-reg a:hover {
          color: var(--gold);
          background: rgba(13, 59, 56, 0.05);
        }

        .ed-reg a svg { transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
        .ed-reg a:hover svg { transform: translateX(-4px); }

        .ed-copy {
          position: absolute;
          bottom: 16px;
          left: 0;
          right: 0;
          z-index: 2;
          text-align: center;
          font-size: 12px;
          color: var(--muted);
        }

        /* ---------- Responsive ---------- */
        @media (max-width: 600px) {
          .ed-nav { padding: 18px 20px; }
          .ed-form-wrap { padding: 32px 22px 26px; border-radius: 24px; }
          .ed-h1 { font-size: 34px; letter-spacing: -1.3px; }
          .fp-stepper { gap: 5px; flex-wrap: wrap; }
          .fp-step-pill { font-size: 10px; padding: 4px 9px; }
          .ed-back span { display: none; }
          .ed-back { padding: 10px 12px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .ed-root *, .ed-root *::before, .ed-root *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div className="ed-root" onMouseMove={handleMove}>
        {/* Background */}
        <div className="ed-dots"></div>
        <div className="ed-mark">FIXNEAR</div>
        <GearTrain />

        {/* NAV */}
        <header className="ed-nav">
          <div className="ed-brand">
            <div className="ed-brand-ico">
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#EAB308"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
              </svg>
            </div>
            <span>
              Fix<b>Near</b>
            </span>
          </div>

          <Link to="/" className="ed-back">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            <span>Back to Home</span>
          </Link>
        </header>

        {/* MAIN */}
        <main className="ed-main">
          <div className="ed-form-wrap">
            {/* Orbiting Key Emblem */}
            <div className="fp-emblem-stage ed-in d1">
              <div className="fp-emblem-ring"></div>
              <div className="fp-emblem-core">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
                </svg>
              </div>
            </div>

            {/* 3-Step Recovery Progress */}
            <div className="fp-stepper ed-in d2">
              <div className="fp-step-pill active">1. Email</div>
              <div className="fp-step-line"></div>
              <div className="fp-step-pill">2. Verify OTP</div>
              <div className="fp-step-line"></div>
              <div className="fp-step-pill">3. Reset</div>
            </div>

            <h1 className="ed-h1">
              <span className="ed-line l1">
                <span>Forgot</span>
              </span>
              <span className="ed-line l2">
                <span>password?</span>
              </span>
            </h1>

            <p className="ed-sub ed-in d3">
              Enter your registered FixNear email below and we'll send a 6-digit
              verification OTP to reset your password.
            </p>

            <form onSubmit={handleSubmit}>
              {/* EMAIL INPUT */}
              <div className="ed-field ed-in d4">
                <span className="ed-ico">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>

                <input
                  id="forgot-email"
                  type="email"
                  className="ed-input"
                  placeholder=" "
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />

                <label className="ed-label" htmlFor="forgot-email">
                  Registered Email Address
                </label>

                {isEmailValid && (
                  <span className="fp-valid-check" title="Valid email format">
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                )}

                <span className="ed-draw"></span>
              </div>

              {/* SUBMIT */}
              <div className="ed-in d5">
                <button type="submit" className="ed-submit" disabled={loading}>
                  <span className="ed-submit-text">
                    {loading ? "Sending OTP..." : "Send Reset OTP"}
                  </span>
                  <span className="ed-circle">
                    {loading ? (
                      <svg
                        className="ed-cog"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                      </svg>
                    ) : (
                      <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                    )}
                  </span>
                </button>
              </div>
            </form>

            <div className="ed-reg ed-in d5">
              <Link to="/login">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 12H5" />
                  <path d="m12 19-7-7 7-7" />
                </svg>
                Back to Login
              </Link>
            </div>
          </div>
        </main>

        <div className="ed-copy">© 2026 FixNear. All rights reserved.</div>
      </div>
    </>
  );
};
