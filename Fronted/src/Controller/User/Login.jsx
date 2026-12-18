import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { LoginThunk } from "../../Store/User/userApi";
import { clearUserError } from "../../Store/User/userSlice";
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

// Animated bus driving along a road
const BusScene = () => (
  <div className="ed-bus-scene" aria-hidden="true">
    {/* Drifting clouds */}
    <svg
      className="ed-cloud ed-cloud1"
      width="70"
      height="24"
      viewBox="0 0 70 24"
    >
      <path
        d="M10 20a8 8 0 0 1 1-16 11 11 0 0 1 21-2 10 10 0 0 1 18 6 8 8 0 0 1 10 12z"
        fill="rgba(13, 59, 56, 0.07)"
      />
    </svg>
    <svg
      className="ed-cloud ed-cloud2"
      width="52"
      height="18"
      viewBox="0 0 70 24"
    >
      <path
        d="M10 20a8 8 0 0 1 1-16 11 11 0 0 1 21-2 10 10 0 0 1 18 6 8 8 0 0 1 10 12z"
        fill="rgba(217, 119, 6, 0.10)"
      />
    </svg>

    {/* Bus */}
    <div className="ed-bus">
      <div className="ed-bus-bounce">
        <svg width="150" height="66" viewBox="0 0 150 66" fill="none">
          {/* speed lines */}
          <g
            className="ed-speed"
            stroke="rgba(13, 59, 56, 0.25)"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <line x1="-26" y1="24" x2="-8" y2="24" />
            <line x1="-34" y1="34" x2="-10" y2="34" />
            <line x1="-22" y1="44" x2="-6" y2="44" />
          </g>

          {/* body */}
          <rect x="4" y="6" width="136" height="44" rx="12" fill="#0D3B38" />
          <rect
            x="4"
            y="6"
            width="136"
            height="44"
            rx="12"
            stroke="rgba(234, 179, 8, 0.55)"
            strokeWidth="1.5"
          />

          {/* gold stripe */}
          <rect x="4" y="38" width="136" height="6" fill="#EAB308" />
          <rect x="4" y="44" width="136" height="3" fill="#D97706" />

          {/* roof light */}
          <rect x="58" y="2" width="28" height="5" rx="2.5" fill="#EAB308" />

          {/* windows */}
          {[14, 40, 66, 92].map((x) => (
            <rect
              key={x}
              x={x}
              y="14"
              width="20"
              height="16"
              rx="4"
              fill="#E7F3F1"
              opacity="0.92"
            />
          ))}
          {/* front windshield */}
          <path
            d="M118 14h12a6 6 0 0 1 6 6v10h-18z"
            fill="#E7F3F1"
            opacity="0.92"
          />

          {/* door */}
          <rect
            x="114"
            y="14"
            width="1.5"
            height="30"
            fill="rgba(234, 179, 8, 0.5)"
          />

          {/* headlight */}
          <rect x="136" y="34" width="6" height="6" rx="2" fill="#FACC15" />
          <path d="M142 32l16 -5v22l-16 -5z" fill="rgba(250, 204, 21, 0.22)" />

          {/* tail light */}
          <rect x="2" y="34" width="3" height="6" rx="1.5" fill="#F87171" />

          {/* wheels */}
          {[34, 112].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="52" r="10" fill="#141413" />
              <g
                className="ed-wheel"
                style={{ transformOrigin: `${cx}px 52px` }}
              >
                <circle cx={cx} cy="52" r="6" fill="#D4D4D8" />
                <circle cx={cx} cy="52" r="2.2" fill="#0D3B38" />
                <line
                  x1={cx - 6}
                  y1="52"
                  x2={cx + 6}
                  y2="52"
                  stroke="#0D3B38"
                  strokeWidth="1.4"
                />
                <line
                  x1={cx}
                  y1="46"
                  x2={cx}
                  y2="58"
                  stroke="#0D3B38"
                  strokeWidth="1.4"
                />
              </g>
            </g>
          ))}
        </svg>
      </div>
    </div>

    {/* Road */}
    <div className="ed-road">
      <div className="ed-road-dash"></div>
    </div>
  </div>
);

export const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading } = useSelector((state) => state.userReducer);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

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

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!formData.email.trim() || !formData.password) {
      toast.error("Please enter email and password");
      return;
    }

    try {
      dispatch(clearUserError());

      const result = await dispatch(
        LoginThunk({
          email: formData.email.trim(),
          password: formData.password,
        }),
      ).unwrap();

      toast.success(result.message || "Login successful!");

      const role = result.user?.role;
      if (role === "admin") {
        navigate("/");
      } else if (role === "mechanic") {
        navigate("/");
      } else {
        navigate("/");
      }
    } catch (error) {
      toast.error(error?.message || "Login failed");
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

        /* ---------- Bus Scene ---------- */
        .ed-bus-scene {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 40px;
          height: 110px;
          overflow: hidden;
          pointer-events: none;
          z-index: 1;
          -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%);
          mask-image: linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%);
        }

        .ed-road {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 14px;
          background: linear-gradient(180deg, rgba(13, 59, 56, 0.16), rgba(13, 59, 56, 0.06));
          border-top: 1.5px solid rgba(13, 59, 56, 0.22);
          overflow: hidden;
        }

        .ed-road-dash {
          position: absolute;
          top: 50%;
          left: 0;
          width: 200%;
          height: 2px;
          margin-top: -1px;
          background: repeating-linear-gradient(
            90deg,
            var(--gold-bright) 0 26px,
            transparent 26px 56px
          );
          opacity: 0.85;
          animation: roadMove 1.1s linear infinite;
        }

        @keyframes roadMove {
          from { transform: translateX(0); }
          to   { transform: translateX(-56px); }
        }

        .ed-bus {
          position: absolute;
          bottom: 8px;
          left: 0;
          animation: busDrive 16s linear infinite;
          will-change: transform;
        }

        @keyframes busDrive {
          0%   { transform: translateX(-200px); }
          100% { transform: translateX(calc(100vw + 60px)); }
        }

        .ed-bus-bounce { animation: busBounce 0.5s ease-in-out infinite alternate; }

        @keyframes busBounce {
          from { transform: translateY(0); }
          to   { transform: translateY(-2px); }
        }

        .ed-wheel { animation: wheelSpin 0.6s linear infinite; }

        @keyframes wheelSpin { to { transform: rotate(360deg); } }

        .ed-speed { animation: speedFlick 0.5s ease-in-out infinite alternate; }

        @keyframes speedFlick {
          from { opacity: 0.2; transform: translateX(0); }
          to   { opacity: 0.9; transform: translateX(-6px); }
        }

        .ed-cloud { position: absolute; will-change: transform; }
        .ed-cloud1 { top: 8px; left: 0; animation: cloudMove 38s linear infinite; }
        .ed-cloud2 { top: 30px; left: 0; animation: cloudMove 54s linear -20s infinite; }

        @keyframes cloudMove {
          from { transform: translateX(-120px); }
          to   { transform: translateX(calc(100vw + 40px)); }
        }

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
          padding: 12px 24px 86px;
        }

        .ed-form-wrap {
          width: 100%;
          max-width: 455px;
          padding: 42px 40px 36px;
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
          animation: fadeUp 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .d1 { animation-delay: 0.2s; }
        .d2 { animation-delay: 0.32s; }
        .d3 { animation-delay: 0.44s; }
        .d4 { animation-delay: 0.56s; }
        .d5 { animation-delay: 0.68s; }
        .d6 { animation-delay: 0.8s; }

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
          margin-bottom: 16px;
        }

        .ed-eyebrow::before {
          content: "";
          width: 28px;
          height: 2px;
          border-radius: 2px;
          background: linear-gradient(90deg, var(--teal), var(--gold-bright));
          transform-origin: left;
          animation: grow 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.4s both;
        }

        @keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }

        /* Line-by-line Heading Reveal */
        .ed-h1 {
          margin: 0 0 12px;
          font-size: 44px;
          font-weight: 800;
          letter-spacing: -1.8px;
          line-height: 1.04;
          color: var(--ink);
        }

        .ed-line {
          display: block;
          overflow: hidden;
          padding-bottom: 4px;
        }

        .ed-line span {
          display: inline-block;
          transform: translateY(110%);
          animation: lineUp 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .ed-line.l1 span { animation-delay: 0.28s; }
        .ed-line.l2 span { animation-delay: 0.42s; }

        @keyframes lineUp { to { transform: translateY(0); } }

        .ed-line.l2 span {
          background: linear-gradient(100deg, #0D3B38 0%, #134E4A 38%, #D97706 55%, #EAB308 65%, #0D3B38 100%);
          background-size: 250% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: lineUp 0.95s cubic-bezier(0.22, 1, 0.36, 1) 0.42s forwards,
                     metal 5.5s linear 1.4s infinite;
        }

        @keyframes metal { to { background-position: 250% center; } }

        .ed-sub {
          margin: 0 0 30px;
          font-size: 14px;
          line-height: 1.65;
          color: var(--muted);
        }

        /* ---------- Architectural Underline Fields ---------- */
        .ed-field {
          position: relative;
          margin-bottom: 24px;
        }

        .ed-input {
          width: 100%;
          height: 56px;
          padding: 22px 44px 4px 32px;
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

        .ed-eye {
          position: absolute;
          right: 0;
          top: 50%;
          margin-top: -17px;
          width: 34px;
          height: 34px;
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

        /* ---------- Meta ---------- */
        .ed-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin: 2px 0 28px;
          font-size: 13px;
        }

        .ed-check {
          display: flex;
          align-items: center;
          gap: 9px;
          font-weight: 500;
          color: var(--steel);
          cursor: pointer;
          user-select: none;
        }

        .ed-check input {
          width: 16px;
          height: 16px;
          accent-color: var(--teal);
          cursor: pointer;
        }

        .ed-forgot {
          position: relative;
          color: var(--teal);
          font-weight: 600;
          text-decoration: none;
          transition: color 0.25s ease;
        }

        .ed-forgot:hover { color: var(--gold); }

        .ed-forgot::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: -3px;
          width: 100%;
          height: 1.5px;
          background: var(--gold-bright);
          transform: scaleX(0);
          transform-origin: right;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .ed-forgot:hover::after {
          transform: scaleX(1);
          transform-origin: left;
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
          gap: 20px;
          margin-top: 26px;
          padding-top: 18px;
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
          .ed-form-wrap { padding: 32px 24px 28px; border-radius: 24px; }
          .ed-h1 { font-size: 36px; letter-spacing: -1.4px; }
          .ed-facts { gap: 12px; font-size: 11px; flex-wrap: wrap; }
          .ed-back span { display: none; }
          .ed-back { padding: 10px 12px; }
          .ed-bus-scene { bottom: 36px; height: 90px; }
          .ed-bus svg { width: 110px; height: auto; }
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
        <BusScene />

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
            <div className="ed-eyebrow ed-in d1">Member Login</div>

            <h1 className="ed-h1">
              <span className="ed-line l1">
                <span>Welcome</span>
              </span>
              <span className="ed-line l2">
                <span>back.</span>
              </span>
            </h1>

            <p className="ed-sub ed-in d2">
              Sign in to book verified mechanics and manage your repair
              services.
            </p>

            <form onSubmit={handleLogin}>
              {/* EMAIL */}
              <div className="ed-field ed-in d3">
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
                  id="login-email"
                  className="ed-input"
                  type="email"
                  name="email"
                  placeholder=" "
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
                <label className="ed-label" htmlFor="login-email">
                  Email address
                </label>
                <span className="ed-draw"></span>
              </div>

              {/* PASSWORD */}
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
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  id="login-password"
                  className="ed-input"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder=" "
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />
                <label className="ed-label" htmlFor="login-password">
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
                      width="18"
                      height="18"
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
                      width="18"
                      height="18"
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
              </div>

              {/* REMEMBER + FORGOT */}
              <div className="ed-meta ed-in d5">
                <label className="ed-check">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  Remember me
                </label>

                <Link to="/forgot-password" className="ed-forgot">
                  Forgot password?
                </Link>
              </div>

              {/* SUBMIT */}
              <div className="ed-in d5">
                <button type="submit" className="ed-submit" disabled={loading}>
                  <span className="ed-submit-text">
                    {loading ? "Signing in..." : "Sign In"}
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

            <div className="ed-reg ed-in d6">
              Don't have an account?
              <Link to="/register">
                Create account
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

            <div className="ed-facts ed-in d6">
              <span>
                <i></i>45 min arrival
              </span>
              <span>
                <i></i>4.9★ rated
              </span>
              <span>
                <i></i>Verified pros
              </span>
            </div>
          </div>
        </main>

        <div className="ed-copy">© 2026 FixNear. All rights reserved.</div>
      </div>
    </>
  );
};
