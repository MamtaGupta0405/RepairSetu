import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ResetPasswordThunk } from "../../Store/User/userApi";
import toast from "react-hot-toast";

export const ResetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const inputRefs = useRef([]);

  const { loading } = useSelector((state) => state.userReducer);

  const otpComplete = otp.every((d) => d !== "");
  const hasMinLen = password.length >= 8;
  const passwordsMatch = Boolean(
    confirmPassword && password === confirmPassword,
  );

  // Live password strength score (0-4)
  const strengthScore = [
    password.length >= 8,
    /[A-Z]/.test(password) && /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  // REDIRECT IF EMAIL IS MISSING
  useEffect(() => {
    if (!email) {
      toast.error("Please request a password reset first");
      navigate("/forgot-password");
    }
  }, [email, navigate]);

  // OTP INPUT CHANGE
  const handleOtpChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;

    const updatedOtp = [...otp];
    updatedOtp[index] = value;

    setOtp(updatedOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // BACKSPACE HANDLING
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // PASTE OTP
  const handlePaste = (e) => {
    e.preventDefault();

    const pastedValue = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedValue) return;

    const updatedOtp = Array(6).fill("");

    pastedValue.split("").forEach((digit, index) => {
      updatedOtp[index] = digit;
    });

    setOtp(updatedOtp);

    const nextIndex = Math.min(pastedValue.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  // RESET PASSWORD
  const handleSubmit = async (e) => {
    e.preventDefault();

    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 6) {
      toast.error("Please enter complete 6-digit OTP");
      return;
    }

    if (!password || !confirmPassword) {
      toast.error("Please enter both passwords");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const result = await dispatch(
        ResetPasswordThunk({
          email,
          otp: enteredOtp,
          newPassword: password,
        }),
      ).unwrap();

      toast.success(result.message || "Password reset successfully!");

      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(error?.message || "Password reset failed");
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        .rp-shell, .rp-shell * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        .rp-shell {
          --teal: #0D3B38;
          --teal-dark: #072422;
          --teal-mid: #134E4A;
          --ink: #141413;
          --steel: #3F3F46;
          --muted: #71717A;
          --paper: #FAF9F6;
          --gold: #D97706;
          --gold-bright: #EAB308;
          --emerald: #10B981;
          --danger: #DC2626;

          min-height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          font-family: 'Sora', sans-serif;
          background: radial-gradient(circle at 12% 18%, #F0F5F3 0%, #FAF9F6 50%, #F4F0E6 100%);
          color: var(--ink);
          position: relative;
          overflow-x: hidden;
        }

        /* Subtle Architectural Crosshatch */
        .rp-mesh {
          position: fixed;
          inset: 0;
          background-image: radial-gradient(rgba(13, 59, 56, 0.11) 1px, transparent 1px);
          background-size: 28px 28px;
          pointer-events: none;
          z-index: 0;
        }

        /* Top Navigation Header */
        .rp-topbar {
          position: relative;
          z-index: 3;
          width: 100%;
          max-width: 1180px;
          margin: 0 auto;
          padding: 24px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          animation: slideDown 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-16px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .rp-brand {
          display: inline-flex;
          align-items: center;
          gap: 11px;
          font-size: 21px;
          font-weight: 800;
          letter-spacing: -0.5px;
          color: var(--ink);
          text-decoration: none;
        }

        .rp-brand-mark {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--teal);
          border: 1.5px solid rgba(234, 179, 8, 0.55);
          color: var(--gold-bright);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 20px rgba(13, 59, 56, 0.2);
        }

        .rp-brand b { color: var(--teal); }
        .rp-brand b::after { content: "."; color: var(--gold-bright); }

        .rp-home-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 18px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid rgba(13, 59, 56, 0.16);
          color: var(--teal);
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          box-shadow: 0 4px 14px rgba(13, 59, 56, 0.05);
          transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .rp-home-link:hover {
          background: var(--teal);
          color: #FFFFFF;
          border-color: var(--teal);
          transform: translateX(-3px);
        }

        .rp-home-link svg { transition: transform 0.3s ease; }
        .rp-home-link:hover svg { transform: translateX(-3px); stroke: var(--gold-bright); }

        /* Main Split Console Frame */
        .rp-stage {
          position: relative;
          z-index: 2;
          flex: 1;
          width: 100%;
          max-width: 1120px;
          margin: 0 auto;
          padding: 8px 24px 44px;
          display: grid;
          grid-template-columns: 0.88fr 1.12fr;
          gap: 28px;
          align-items: stretch;
        }

        /* ================= LEFT SECURITY LEDGER CARD ================= */
        .rp-ledger {
          position: relative;
          border-radius: 30px;
          background: linear-gradient(160deg, var(--teal-dark) 0%, var(--teal) 58%, var(--teal-mid) 100%);
          color: #FFFFFF;
          padding: 38px 34px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          box-shadow: 0 28px 60px -18px rgba(13, 59, 56, 0.42);
          animation: cardEnterLeft 0.85s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes cardEnterLeft {
          from { opacity: 0; transform: translateX(-26px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        /* Subtle Orbital Arcs */
        .rp-arc {
          position: absolute;
          border-radius: 50%;
          border: 1px dashed rgba(234, 179, 8, 0.24);
          pointer-events: none;
        }

        .rp-arc.a1 {
          width: 300px;
          height: 300px;
          top: -110px;
          right: -110px;
          animation: spinSlow 36s linear infinite;
        }

        .rp-arc.a2 {
          width: 240px;
          height: 240px;
          bottom: -90px;
          left: -90px;
          border-style: solid;
          border-color: rgba(255, 255, 255, 0.06);
        }

        @keyframes spinSlow {
          to { transform: rotate(360deg); }
        }

        .rp-lock-emblem {
          position: relative;
          width: 64px;
          height: 64px;
          border-radius: 20px;
          background: rgba(234, 179, 8, 0.14);
          border: 1.5px solid rgba(234, 179, 8, 0.5);
          color: var(--gold-bright);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 22px;
          box-shadow: 0 14px 28px rgba(0, 0, 0, 0.24);
          animation: gentleFloat 4.2s ease-in-out infinite;
        }

        @keyframes gentleFloat {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-7px); }
        }

        .rp-ledger h2 {
          font-size: 30px;
          font-weight: 800;
          line-height: 1.15;
          letter-spacing: -1px;
          margin-bottom: 12px;
        }

        .rp-ledger h2 span { color: var(--gold-bright); }

        .rp-ledger-sub {
          font-size: 13.5px;
          line-height: 1.65;
          color: rgba(255, 255, 255, 0.74);
          margin-bottom: 26px;
        }

        /* Live Security Checklist Widget */
        .rp-audit-box {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          padding: 18px 20px;
        }

        .rp-audit-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          color: #FEF08A;
          margin-bottom: 12px;
        }

        .rp-strength-bars {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 6px;
          margin-bottom: 16px;
        }

        .rp-s-bar {
          height: 5px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.14);
          transition: all 0.35s ease;
        }

        .rp-s-bar.on-1 { background: #F59E0B; }
        .rp-s-bar.on-2 { background: #EAB308; }
        .rp-s-bar.on-3 { background: #34D399; }
        .rp-s-bar.on-4 { background: #10B981; box-shadow: 0 0 10px rgba(16, 185, 129, 0.6); }

        .rp-check-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 10px;
          font-size: 12.5px;
        }

        .rp-check-item {
          display: flex;
          align-items: center;
          gap: 10px;
          color: rgba(255, 255, 255, 0.62);
          transition: color 0.25s ease;
        }

        .rp-check-item.passed {
          color: #FFFFFF;
          font-weight: 600;
        }

        .rp-check-dot {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          border: 1.5px solid rgba(255, 255, 255, 0.28);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          flex-shrink: 0;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .rp-check-item.passed .rp-check-dot {
          background: var(--emerald);
          border-color: var(--emerald);
          color: var(--teal-dark);
          transform: scale(1.08);
        }

        .rp-ledger-foot {
          margin-top: 22px;
          padding-top: 16px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          font-size: 11.5px;
          color: rgba(255, 255, 255, 0.55);
          display: flex;
          justify-content: space-between;
        }

        /* ================= RIGHT STUDIO CONSOLE ================= */
        .rp-console {
          border-radius: 30px;
          background: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(16px);
          border: 1.5px solid #FFFFFF;
          box-shadow:
            0 28px 65px -16px rgba(13, 59, 56, 0.12),
            0 0 0 1px rgba(13, 59, 56, 0.06);
          padding: 38px 42px 32px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          animation: cardEnterRight 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both;
        }

        @keyframes cardEnterRight {
          from { opacity: 0; transform: translateX(26px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        .rp-header {
          margin-bottom: 24px;
        }

        .rp-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: var(--gold);
          margin-bottom: 10px;
        }

        .rp-header h1 {
          font-size: 34px;
          font-weight: 800;
          letter-spacing: -1.3px;
          line-height: 1.1;
          color: var(--ink);
          margin-bottom: 8px;
        }

        .rp-header h1 span { color: var(--teal); }

        .rp-email-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          font-size: 13.5px;
          color: var(--muted);
        }

        .rp-email-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          border-radius: 999px;
          background: rgba(13, 59, 56, 0.06);
          border: 1px solid rgba(217, 119, 6, 0.35);
          color: var(--teal);
          font-weight: 700;
          font-size: 12.5px;
          word-break: break-all;
        }

        /* Section Label */
        .rp-sec-label {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: var(--teal);
          margin-bottom: 10px;
        }

        /* 6-Digit OTP Matrix */
        .rp-otp-row {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 9px;
          margin-bottom: 22px;
        }

        .rp-otp-box {
          width: 100%;
          min-width: 0;
          height: 54px;
          border-radius: 15px;
          border: 1.5px solid #DFDDD4;
          background: var(--paper);
          text-align: center;
          font-family: inherit;
          font-size: 22px;
          font-weight: 800;
          color: var(--ink);
          outline: none;
          transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .rp-otp-box:hover {
          border-color: var(--teal);
          background: #FFFFFF;
        }

        .rp-otp-box:focus {
          border-color: var(--teal);
          background: #FFFFFF;
          box-shadow: 0 8px 20px -6px rgba(13, 59, 56, 0.18), 0 0 0 3px rgba(234, 179, 8, 0.3);
          transform: translateY(-3px);
        }

        .rp-otp-box.filled {
          border-color: var(--gold-bright);
          background: #FFFFFF;
          color: var(--teal);
        }

        /* Architectural Underline Password Inputs */
        .rp-pass-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
          margin-bottom: 24px;
        }

        .rp-field {
          position: relative;
        }

        .rp-input {
          width: 100%;
          height: 54px;
          padding: 20px 38px 4px 28px;
          font-family: inherit;
          font-size: 14px;
          font-weight: 500;
          color: var(--ink);
          background: transparent;
          border: none;
          border-bottom: 1.5px solid #E2DFD7;
          outline: none;
          transition: border-color 0.3s ease;
        }

        .rp-input:hover { border-bottom-color: #B8B4A8; }

        .rp-label {
          position: absolute;
          left: 28px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 13px;
          font-weight: 500;
          color: var(--muted);
          pointer-events: none;
          transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .rp-input:focus + .rp-label,
        .rp-input:not(:placeholder-shown) + .rp-label {
          top: 8px;
          transform: translateY(0);
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 1.3px;
          text-transform: uppercase;
          color: var(--teal);
        }

        .rp-ico {
          position: absolute;
          left: 0;
          top: 50%;
          margin-top: -8px;
          color: #9CA3AF;
          display: flex;
          pointer-events: none;
          transition: all 0.3s ease;
        }

        .rp-field:focus-within .rp-ico {
          color: var(--teal);
          transform: scale(1.15);
        }

        .rp-eye {
          position: absolute;
          right: 2px;
          top: 50%;
          margin-top: -14px;
          width: 28px;
          height: 28px;
          border: none;
          background: transparent;
          color: var(--muted);
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .rp-eye:hover {
          color: var(--teal);
          background: rgba(13, 59, 56, 0.08);
        }

        .rp-bar {
          position: absolute;
          left: 0;
          bottom: 0;
          height: 2px;
          width: 100%;
          background: linear-gradient(90deg, var(--teal) 0%, var(--gold-bright) 100%);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }

        .rp-field:focus-within .rp-bar { transform: scaleX(1); }

        .rp-bar.valid {
          background: var(--emerald);
          transform: scaleX(1);
        }

        .rp-bar.invalid {
          background: var(--danger);
          transform: scaleX(1);
        }

        .rp-status-note {
          margin-top: 6px;
          font-size: 11px;
          font-weight: 600;
          color: var(--muted);
        }

        .rp-status-note.ok { color: var(--emerald); }
        .rp-status-note.err { color: var(--danger); }

        /* Luxury Pill CTA Button */
        .rp-submit {
          position: relative;
          width: 100%;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 8px 0 30px;
          border: 1px solid rgba(234, 179, 8, 0.4);
          border-radius: 999px;
          background: linear-gradient(135deg, var(--teal) 0%, var(--teal-mid) 100%);
          color: #FFFFFF;
          font-family: inherit;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          overflow: hidden;
          box-shadow: 0 18px 36px -12px rgba(13, 59, 56, 0.45);
          transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .rp-submit::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .rp-submit:hover:not(:disabled)::before { transform: translateX(0); }

        .rp-submit:hover:not(:disabled) {
          transform: translateY(-3px);
          color: var(--ink);
          border-color: var(--gold-bright);
          box-shadow: 0 22px 44px -12px rgba(217, 119, 6, 0.5);
        }

        .rp-submit:disabled {
          opacity: 0.78;
          cursor: not-allowed;
        }

        .rp-submit > * { position: relative; z-index: 1; }

        .rp-submit-orb {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: var(--gold-bright);
          color: var(--ink);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .rp-submit:hover:not(:disabled) .rp-submit-orb {
          background: var(--teal);
          color: var(--gold-bright);
          transform: rotate(-45deg) scale(1.06);
        }

        .rp-spin { animation: spinSlow 1s linear infinite; }

        /* Footer Back Link */
        .rp-footer {
          margin-top: 22px;
          padding-top: 16px;
          border-top: 1px solid rgba(13, 59, 56, 0.08);
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 13px;
          color: var(--muted);
        }

        .rp-back-login {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--teal);
          font-weight: 700;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .rp-back-login:hover { color: var(--gold); }

        /* ================= RESPONSIVE ================= */
        @media (max-width: 960px) {
          .rp-stage {
            grid-template-columns: 1fr;
            max-width: 540px;
          }

          .rp-ledger {
            padding: 28px 26px;
          }

          .rp-console {
            padding: 32px 26px;
          }
        }

        @media (max-width: 600px) {
          .rp-topbar { padding: 18px 20px; }
          .rp-pass-grid { grid-template-columns: 1fr; gap: 16px; }
          .rp-header h1 { font-size: 28px; }
          .rp-otp-row { gap: 6px; }
          .rp-otp-box { height: 48px; border-radius: 12px; font-size: 19px; }
          .rp-home-link span { display: none; }
          .rp-home-link { padding: 9px 12px; }
        }
      `}</style>

      <div className="rp-shell">
        <div className="rp-mesh"></div>

        {/* TOP BAR */}
        <header className="rp-topbar">
          <Link to="/" className="rp-brand">
            <div className="rp-brand-mark">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
              </svg>
            </div>
            <span>
              Fix<b>Near</b>
            </span>
          </Link>

          <Link to="/" className="rp-home-link">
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

        {/* MAIN SPLIT CONSOLE */}
        <main className="rp-stage">
          {/* LEFT SECURITY LEDGER */}
          <aside className="rp-ledger">
            <div className="rp-arc a1"></div>
            <div className="rp-arc a2"></div>

            <div>
              <div className="rp-lock-emblem">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  <circle cx="12" cy="16" r="1" />
                </svg>
              </div>

              <h2>
                Restore <span>account</span> access safely.
              </h2>
              <p className="rp-ledger-sub">
                Verify your 6-digit recovery code and configure a strong new
                password to protect your bookings and service history.
              </p>

              {/* Live Security Audit Widget */}
              <div className="rp-audit-box">
                <div className="rp-audit-head">
                  <span>Password Strength</span>
                  <span>
                    {strengthScore <= 1
                      ? "Basic"
                      : strengthScore === 2
                        ? "Fair"
                        : strengthScore === 3
                          ? "Strong"
                          : "Fortified"}
                  </span>
                </div>

                <div className="rp-strength-bars">
                  {[1, 2, 3, 4].map((lvl) => (
                    <div
                      key={lvl}
                      className={`rp-s-bar ${
                        password && strengthScore >= lvl
                          ? `on-${strengthScore}`
                          : ""
                      }`}
                    ></div>
                  ))}
                </div>

                <ul className="rp-check-list">
                  <li
                    className={`rp-check-item ${otpComplete ? "passed" : ""}`}
                  >
                    <span className="rp-check-dot">
                      {otpComplete ? "✓" : "1"}
                    </span>
                    6-digit verification code entered
                  </li>
                  <li className={`rp-check-item ${hasMinLen ? "passed" : ""}`}>
                    <span className="rp-check-dot">
                      {hasMinLen ? "✓" : "2"}
                    </span>
                    Minimum 8 characters password
                  </li>
                  <li
                    className={`rp-check-item ${passwordsMatch ? "passed" : ""}`}
                  >
                    <span className="rp-check-dot">
                      {passwordsMatch ? "✓" : "3"}
                    </span>
                    Both password fields match
                  </li>
                </ul>
              </div>
            </div>

            <div className="rp-ledger-foot">
              <span>256-Bit Encrypted</span>
              <span>© 2026 FixNear</span>
            </div>
          </aside>

          {/* RIGHT FORM CONSOLE */}
          <section className="rp-console">
            <div className="rp-header">
              <div className="rp-badge">Credential Recovery</div>
              <h1>
                Reset <span>password.</span>
              </h1>
              <div className="rp-email-row">
                <span>Code dispatched to</span>
                <span className="rp-email-pill">{email}</span>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              {/* 6-DIGIT OTP */}
              <div className="rp-sec-label">
                <span>Verification Code</span>
                <span>{otp.filter(Boolean).length}/6 digits</span>
              </div>

              <div className="rp-otp-row">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    className={`rp-otp-box ${digit ? "filled" : ""}`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(e.target.value, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onPaste={handlePaste}
                    aria-label={`OTP digit ${index + 1}`}
                  />
                ))}
              </div>

              {/* PASSWORD PAIR */}
              <div className="rp-pass-grid">
                {/* NEW PASSWORD */}
                <div className="rp-field">
                  <span className="rp-ico">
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
                    id="reset-new-password"
                    className="rp-input"
                    type={showPassword ? "text" : "password"}
                    placeholder=" "
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                  <label className="rp-label" htmlFor="reset-new-password">
                    New Password
                  </label>
                  <button
                    type="button"
                    className="rp-eye"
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
                  <span className="rp-bar"></span>
                  <div className="rp-status-note">
                    Use at least 8 characters.
                  </div>
                </div>

                {/* CONFIRM PASSWORD */}
                <div className="rp-field">
                  <span className="rp-ico">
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
                    id="reset-confirm-password"
                    className="rp-input"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder=" "
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                  <label className="rp-label" htmlFor="reset-confirm-password">
                    Confirm Password
                  </label>
                  <button
                    type="button"
                    className="rp-eye"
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
                  <span
                    className={`rp-bar ${
                      confirmPassword
                        ? passwordsMatch
                          ? "valid"
                          : "invalid"
                        : ""
                    }`}
                  ></span>
                  {confirmPassword ? (
                    <div
                      className={`rp-status-note ${
                        passwordsMatch ? "ok" : "err"
                      }`}
                    >
                      {passwordsMatch
                        ? "✓ Passwords match"
                        : "✕ Passwords do not match"}
                    </div>
                  ) : (
                    <div className="rp-status-note">Re-enter new password.</div>
                  )}
                </div>
              </div>

              {/* SUBMIT BUTTON */}
              <button type="submit" className="rp-submit" disabled={loading}>
                <span>
                  {loading ? "Resetting Password..." : "Reset Password"}
                </span>
                <span className="rp-submit-orb">
                  {loading ? (
                    <svg
                      className="rp-spin"
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                  ) : (
                    <svg
                      width="19"
                      height="19"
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
            </form>

            <div className="rp-footer">
              <span>Remembered your password?</span>
              <Link to="/login" className="rp-back-login">
                ← Back to Login
              </Link>
            </div>
          </section>
        </main>
      </div>
    </>
  );
};
