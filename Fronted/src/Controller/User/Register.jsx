import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { RegisterThunk } from "../../Store/User/userApi";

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

export const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const passwordsMatch =
    formData.confirmPassword && formData.password === formData.confirmPassword;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Soft glow that follows the cursor across the page
  const handleMove = (e) => {
    e.currentTarget.style.setProperty("--mx", `${e.clientX}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY}px`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { name, email, phone, password, confirmPassword } = formData;

    if (
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password ||
      !confirmPassword
    ) {
      return toast.error("Please fill all fields");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return toast.error("Please enter a valid email");
    }

    if (!/^\d{10}$/.test(phone)) {
      return toast.error("Enter a valid 10-digit phone number");
    }

    if (password.length < 8) {
      return toast.error("Password must be at least 8 characters");
    }

    if (password !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    try {
      setLoading(true);

      const response = await dispatch(
        RegisterThunk({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          password,
        }),
      ).unwrap();

      toast.success(response?.message || "Account created successfully!");

      navigate("/OtpVerify", {
        state: { email: email.trim().toLowerCase() },
      });
    } catch (error) {
      toast.error(error?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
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
          --danger: #DC2626;

          min-height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          font-family: 'Sora', sans-serif;
          color: var(--steel);
          background: radial-gradient(circle at 80% 12%, #F1F6F4 0%, #FAF9F6 48%, #F6F3EB 100%);
          position: relative;
          overflow-x: hidden;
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
          padding: 22px 44px;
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
          padding: 8px 24px 72px;
        }

        .ed-form-wrap {
          width: 100%;
          max-width: 540px;
          padding: 38px 42px 32px;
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
        .d1 { animation-delay: 0.16s; }
        .d2 { animation-delay: 0.26s; }
        .d3 { animation-delay: 0.36s; }
        .d4 { animation-delay: 0.46s; }
        .d5 { animation-delay: 0.56s; }
        .d6 { animation-delay: 0.66s; }
        .d7 { animation-delay: 0.76s; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .ed-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2.2px;
          text-transform: uppercase;
          color: var(--teal);
          margin-bottom: 14px;
        }

        .ed-eyebrow::before {
          content: "";
          width: 28px;
          height: 2px;
          border-radius: 2px;
          background: linear-gradient(90deg, var(--teal), var(--gold-bright));
          transform-origin: left;
          animation: grow 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.35s both;
        }

        @keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }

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

        .ed-line.l1 span { animation-delay: 0.22s; }
        .ed-line.l2 span { animation-delay: 0.36s; }

        @keyframes lineUp { to { transform: translateY(0); } }

        .ed-line.l2 span {
          background: linear-gradient(100deg, #0D3B38 0%, #134E4A 38%, #D97706 55%, #EAB308 65%, #0D3B38 100%);
          background-size: 250% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: lineUp 0.95s cubic-bezier(0.22, 1, 0.36, 1) 0.36s forwards,
                     metal 5.5s linear 1.3s infinite;
        }

        @keyframes metal { to { background-position: 250% center; } }

        .ed-sub {
          margin: 0 0 24px;
          font-size: 13.5px;
          line-height: 1.6;
          color: var(--muted);
        }

        /* ---------- Two-Column Row for Name & Phone ---------- */
        .ed-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        /* ---------- Architectural Underline Fields ---------- */
        .ed-field {
          position: relative;
          margin-bottom: 20px;
        }

        .ed-input {
          width: 100%;
          height: 54px;
          padding: 21px 38px 4px 30px;
          font-family: inherit;
          font-size: 14.5px;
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

        .ed-input.is-valid { border-bottom-color: var(--emerald); }
        .ed-input.is-invalid { border-bottom-color: var(--danger); }

        .ed-input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 1000px #FFFFFF inset;
          -webkit-text-fill-color: var(--ink);
        }

        .ed-label {
          position: absolute;
          left: 30px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 13.5px;
          font-weight: 500;
          color: var(--muted);
          pointer-events: none;
          transform-origin: left;
          transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .ed-input:focus + .ed-label,
        .ed-input:not(:placeholder-shown) + .ed-label {
          top: 8px;
          transform: translateY(0);
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          color: var(--teal);
        }

        .ed-ico {
          position: absolute;
          left: 0;
          top: 50%;
          margin-top: -8px;
          display: flex;
          color: #9CA3AF;
          pointer-events: none;
          transition: all 0.32s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .ed-field:focus-within .ed-ico {
          color: var(--teal);
          transform: scale(1.16) rotate(-6deg);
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

        .ed-eye {
          position: absolute;
          right: 0;
          top: 50%;
          margin-top: -16px;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          border-radius: 50%;
          background: transparent;
          color: #9CA3AF;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .ed-eye:hover {
          color: var(--teal);
          background: rgba(13, 59, 56, 0.08);
          transform: scale(1.08);
        }

        .ed-hint {
          display: block;
          margin-top: 6px;
          font-size: 11px;
          font-weight: 500;
          color: var(--muted);
        }

        .ed-match-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          margin-top: 7px;
          font-size: 11.5px;
          font-weight: 700;
          animation: fadeUp 0.3s ease both;
        }

        .ed-match-badge.ok { color: var(--emerald); }
        .ed-match-badge.err { color: var(--danger); }

        /* ---------- Luxury Pill Button (Forest Teal -> Gold Sweep) ---------- */
        .ed-submit {
          position: relative;
          width: 100%;
          height: 58px;
          margin-top: 8px;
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
          width: 42px;
          height: 42px;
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
          margin-top: 22px;
          text-align: center;
          font-size: 13.5px;
          color: var(--muted);
        }

        .ed-reg a {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          margin-left: 6px;
          color: var(--teal);
          font-weight: 700;
          text-decoration: none;
          border-bottom: 2px solid var(--gold-bright);
          padding-bottom: 1px;
          transition: color 0.25s ease;
        }

        .ed-reg a:hover { color: var(--gold); }
        .ed-reg a svg { transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
        .ed-reg a:hover svg { transform: translate(3px, -3px); }

        .ed-facts {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 18px;
          margin-top: 22px;
          padding-top: 16px;
          border-top: 1px solid rgba(13, 59, 56, 0.08);
          font-size: 11.5px;
          font-weight: 600;
          color: var(--steel);
        }

        .ed-facts span {
          display: inline-flex;
          align-items: center;
          gap: 7px;
        }

        .ed-facts i {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--emerald);
          box-shadow: 0 0 8px rgba(16, 185, 129, 0.6);
          animation: blink 2.4s ease-in-out infinite;
        }

        .ed-facts span:nth-child(2) i {
          background: var(--gold-bright);
          box-shadow: 0 0 8px rgba(234, 179, 8, 0.65);
          animation-delay: 0.4s;
        }
        .ed-facts span:nth-child(3) i { animation-delay: 0.8s; }

        @keyframes blink {
          0%, 100% { opacity: 0.45; transform: scale(0.85); }
          50%      { opacity: 1; transform: scale(1.3); }
        }

        .ed-copy {
          position: relative;
          z-index: 2;
          padding-bottom: 18px;
          text-align: center;
          font-size: 12px;
          color: var(--muted);
        }

        /* ---------- Responsive ---------- */
        @media (max-width: 620px) {
          .ed-nav { padding: 18px 20px; }
          .ed-form-wrap { padding: 30px 22px 26px; border-radius: 24px; }
          .ed-grid-2 { grid-template-columns: 1fr; gap: 0; }
          .ed-h1 { font-size: 34px; letter-spacing: -1.3px; }
          .ed-facts { gap: 12px; font-size: 11px; flex-wrap: wrap; }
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
            <div className="ed-eyebrow ed-in d1">New Member</div>

            <h1 className="ed-h1">
              <span className="ed-line l1">
                <span>Create your</span>
              </span>
              <span className="ed-line l2">
                <span>account.</span>
              </span>
            </h1>

            <p className="ed-sub ed-in d2">
              Join FixNear for doorstep AC, refrigerator & home appliance
              repairs by verified experts.
            </p>

            <form onSubmit={handleSubmit}>
              {/* NAME & PHONE ROW */}
              <div className="ed-grid-2 ed-in d3">
                <div className="ed-field">
                  <span className="ed-ico">
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <input
                    id="reg-name"
                    className="ed-input"
                    type="text"
                    name="name"
                    placeholder=" "
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                  />
                  <label className="ed-label" htmlFor="reg-name">
                    Full Name
                  </label>
                  <span className="ed-draw"></span>
                </div>

                <div className="ed-field">
                  <span className="ed-ico">
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </span>
                  <input
                    id="reg-phone"
                    className="ed-input"
                    type="tel"
                    name="phone"
                    placeholder=" "
                    value={formData.phone}
                    onChange={handleChange}
                    maxLength={10}
                    inputMode="numeric"
                    autoComplete="tel"
                    required
                  />
                  <label className="ed-label" htmlFor="reg-phone">
                    Phone Number
                  </label>
                  <span className="ed-draw"></span>
                </div>
              </div>

              {/* EMAIL */}
              <div className="ed-field ed-in d4">
                <span className="ed-ico">
                  <svg
                    width="17"
                    height="17"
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
                  id="reg-email"
                  className="ed-input"
                  type="email"
                  name="email"
                  placeholder=" "
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
                <label className="ed-label" htmlFor="reg-email">
                  Email Address
                </label>
                <span className="ed-draw"></span>
              </div>

              {/* PASSWORD */}
              <div className="ed-field ed-in d5">
                <span className="ed-ico">
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  id="reg-password"
                  className="ed-input"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder=" "
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <label className="ed-label" htmlFor="reg-password">
                  Password
                </label>
                <button
                  type="button"
                  className="ed-eye"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? "Hide Password" : "Show Password"}
                >
                  {showPassword ? (
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                      <line x1="2" x2="22" y1="2" y2="22" />
                    </svg>
                  ) : (
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
                <span className="ed-draw"></span>
                <span className="ed-hint">Minimum 8 characters required.</span>
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="ed-field ed-in d6">
                <span className="ed-ico">
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </span>
                <input
                  id="reg-confirm-password"
                  className={`ed-input ${
                    formData.confirmPassword
                      ? passwordsMatch
                        ? "is-valid"
                        : "is-invalid"
                      : ""
                  }`}
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder=" "
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <label className="ed-label" htmlFor="reg-confirm-password">
                  Confirm Password
                </label>
                <button
                  type="button"
                  className="ed-eye"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  title={
                    showConfirmPassword ? "Hide Password" : "Show Password"
                  }
                >
                  {showConfirmPassword ? (
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                      <line x1="2" x2="22" y1="2" y2="22" />
                    </svg>
                  ) : (
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
                <span className="ed-draw"></span>

                {formData.confirmPassword && (
                  <span
                    className={`ed-match-badge ${passwordsMatch ? "ok" : "err"}`}
                  >
                    {passwordsMatch
                      ? "✓ Passwords match"
                      : "✕ Passwords do not match"}
                  </span>
                )}
              </div>

              {/* SUBMIT */}
              <div className="ed-in d6">
                <button type="submit" className="ed-submit" disabled={loading}>
                  <span className="ed-submit-text">
                    {loading ? "Creating your account..." : "Create Account"}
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
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 12h14" />
                        <path d="m12 5 7 7-7 7" />
                      </svg>
                    )}
                  </span>
                </button>
              </div>
            </form>

            <div className="ed-reg ed-in d7">
              Already a member?
              <Link to="/login">
                Sign in to your account
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 17 17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              </Link>
            </div>

            <div className="ed-facts ed-in d7">
              <span>
                <i></i>Verified Pros
              </span>
              <span>
                <i></i>Instant OTP
              </span>
              <span>
                <i></i>90-Day Warranty
              </span>
            </div>
          </div>
        </main>

        <div className="ed-copy">
          © 2026 FixNear. Made for your everyday needs.
        </div>
      </div>
    </>
  );
};
