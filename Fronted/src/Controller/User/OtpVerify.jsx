import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { VerifyOTPThunk, ResendOTPThunk } from "../../Store/User/userApi";
import toast from "react-hot-toast";

export const OtpVerify = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const [isResending, setIsResending] = useState(false);

  const inputRefs = useRef([]);

  const { loading } = useSelector((state) => state.userReducer);

  const filledCount = otp.filter(Boolean).length;
  const isComplete = filledCount === 6;

  // Countdown timer
  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // Redirect if email is missing
  useEffect(() => {
    if (!email) {
      toast.error("Please register first");
      navigate("/register");
    }
  }, [email, navigate]);

  // OTP input change
  const handleChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;

    const updatedOtp = [...otp];
    updatedOtp[index] = value;

    setOtp(updatedOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Backspace handling
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Paste OTP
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

  // Verify OTP
  const handleVerify = async (e) => {
    e.preventDefault();

    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 6) {
      toast.error("Please enter complete 6-digit OTP");
      return;
    }

    try {
      const result = await dispatch(
        VerifyOTPThunk({
          email,
          otp: enteredOtp,
        }),
      ).unwrap();

      toast.success(result.message || "Email verified successfully!");

      navigate("/login");
    } catch (error) {
      toast.error(error?.message || "OTP verification failed");
    }
  };

  // RESEND OTP
  const handleResend = async () => {
    if (timer > 0 || isResending) return;

    try {
      setIsResending(true);

      const result = await dispatch(ResendOTPThunk({ email })).unwrap();

      toast.success(result.message || "New OTP sent successfully!");

      setOtp(["", "", "", "", "", ""]);
      setTimer(60);
      inputRefs.current[0]?.focus();
    } catch (error) {
      toast.error(error?.message || "Unable to resend OTP");
    } finally {
      setIsResending(false);
    }
  };

  const ringCircumference = 2 * Math.PI * 14;
  const ringOffset = ringCircumference - (timer / 60) * ringCircumference;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        .ov-layout, .ov-layout * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        .ov-layout {
          --teal: #0D3B38;
          --teal-deep: #072624;
          --teal-mid: #134E4A;
          --ink: #141413;
          --steel: #3F3F46;
          --muted: #71717A;
          --paper: #FAF9F6;
          --gold: #D97706;
          --gold-bright: #EAB308;
          --emerald: #10B981;

          min-height: 100vh;
          width: 100%;
          display: grid;
          grid-template-columns: 0.92fr 1.08fr;
          font-family: 'Sora', sans-serif;
          background: var(--paper);
          color: var(--ink);
          overflow-x: hidden;
        }

        /* ================= LEFT VAULT STAGE ================= */
        .ov-vault {
          position: relative;
          background: linear-gradient(155deg, var(--teal-deep) 0%, var(--teal) 52%, var(--teal-mid) 100%);
          color: #FFFFFF;
          padding: 38px 46px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
        }

        /* Architectural Diagonal Grid Lines */
        .ov-vault-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(234, 179, 8, 0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(234, 179, 8, 0.06) 1px, transparent 1px);
          background-size: 38px 38px;
          mask-image: radial-gradient(circle at 35% 45%, #000 18%, transparent 78%);
          -webkit-mask-image: radial-gradient(circle at 35% 45%, #000 18%, transparent 78%);
          pointer-events: none;
        }

        /* Rotating Concentric Dial Rings */
        .ov-dial {
          position: absolute;
          right: -130px;
          top: 50%;
          transform: translateY(-50%);
          width: 440px;
          height: 440px;
          pointer-events: none;
        }

        .ov-dial-ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 1.5px dashed rgba(234, 179, 8, 0.28);
          animation: dialSpin 34s linear infinite;
        }

        .ov-dial-ring.r2 {
          inset: 46px;
          border-style: solid;
          border-color: rgba(255, 255, 255, 0.08);
          animation: dialSpin 22s linear infinite reverse;
        }

        .ov-dial-ring.r3 {
          inset: 96px;
          border: 1px dashed rgba(16, 185, 129, 0.35);
          animation: dialSpin 16s linear infinite;
        }

        @keyframes dialSpin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        /* Brand Header */
        .ov-brand {
          position: relative;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          gap: 12px;
          font-size: 22px;
          font-weight: 800;
          letter-spacing: -0.6px;
          color: #FFFFFF;
          text-decoration: none;
          animation: slideInLeft 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .ov-brand-badge {
          width: 42px;
          height: 42px;
          border-radius: 14px;
          background: rgba(234, 179, 8, 0.14);
          border: 1px solid rgba(234, 179, 8, 0.45);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--gold-bright);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.22);
        }

        .ov-brand span { color: var(--gold-bright); }

        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-22px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        /* Center Security Showcase */
        .ov-vault-center {
          position: relative;
          z-index: 2;
          max-width: 410px;
          margin: 32px 0;
          animation: slideInLeft 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both;
        }

        .ov-shield-orb {
          position: relative;
          width: 72px;
          height: 72px;
          border-radius: 22px;
          background: linear-gradient(135deg, rgba(234, 179, 8, 0.22), rgba(16, 185, 129, 0.16));
          border: 1.5px solid rgba(234, 179, 8, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--gold-bright);
          margin-bottom: 24px;
          box-shadow: 0 18px 36px rgba(0, 0, 0, 0.25);
          animation: floatOrb 4s ease-in-out infinite;
        }

        .ov-shield-orb::after {
          content: "";
          position: absolute;
          inset: -6px;
          border-radius: 26px;
          border: 1px solid rgba(234, 179, 8, 0.3);
          animation: pulseAura 2.6s ease-out infinite;
        }

        @keyframes floatOrb {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-8px); }
        }

        @keyframes pulseAura {
          0%   { transform: scale(0.95); opacity: 0.85; }
          100% { transform: scale(1.22); opacity: 0; }
        }

        .ov-vault-center h2 {
          font-size: 36px;
          font-weight: 800;
          line-height: 1.12;
          letter-spacing: -1.2px;
          margin-bottom: 14px;
        }

        .ov-vault-center h2 em {
          font-style: normal;
          color: var(--gold-bright);
        }

        .ov-vault-center p {
          font-size: 14px;
          line-height: 1.7;
          color: rgba(255, 255, 255, 0.76);
          margin-bottom: 28px;
        }

        /* Live Interactive OTP Telemetry Widget */
        .ov-telemetry-card {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.14);
          backdrop-filter: blur(12px);
          border-radius: 20px;
          padding: 18px 20px;
        }

        .ov-tel-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11.5px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1.3px;
          color: #FEF08A;
          margin-bottom: 12px;
        }

        .ov-tel-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--emerald);
        }

        .ov-tel-status i {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--emerald);
          box-shadow: 0 0 8px var(--emerald);
          animation: blinkDot 1.6s infinite;
        }

        @keyframes blinkDot {
          0%, 100% { opacity: 0.4; }
          50%      { opacity: 1; }
        }

        .ov-tel-bars {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 8px;
        }

        .ov-tel-seg {
          height: 6px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.14);
          transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .ov-tel-seg.filled {
          background: linear-gradient(90deg, var(--gold-bright), var(--emerald));
          box-shadow: 0 0 12px rgba(234, 179, 8, 0.55);
          transform: scaleY(1.25);
        }

        .ov-vault-footer {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 12px;
          color: rgba(255, 255, 255, 0.58);
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          padding-top: 18px;
        }

        /* ================= RIGHT STUDIO PANEL ================= */
        .ov-studio {
          position: relative;
          background: radial-gradient(circle at 85% 15%, #F1F6F4 0%, #FAF9F6 55%, #F5F2EA 100%);
          padding: 36px 52px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .ov-studio-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          animation: fadeDown 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes fadeDown {
          from { opacity: 0; transform: translateY(-14px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .ov-nav-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 18px;
          border-radius: 999px;
          background: #FFFFFF;
          border: 1px solid rgba(13, 59, 56, 0.16);
          color: var(--teal);
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          box-shadow: 0 4px 12px rgba(13, 59, 56, 0.05);
          transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .ov-nav-pill:hover {
          background: var(--teal);
          color: #FFFFFF;
          border-color: var(--teal);
          transform: translateX(-3px);
        }

        .ov-nav-pill svg { transition: transform 0.3s ease; }
        .ov-nav-pill:hover svg { transform: translateX(-3px); stroke: var(--gold-bright); }

        /* 3-Step Horizontal Timeline */
        .ov-steps {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 11.5px;
          font-weight: 700;
        }

        .ov-step {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 11px;
          border-radius: 999px;
          color: var(--muted);
          background: rgba(13, 59, 56, 0.04);
        }

        .ov-step.done {
          color: var(--emerald);
          background: rgba(16, 185, 129, 0.1);
        }

        .ov-step.active {
          color: #FFFFFF;
          background: var(--teal);
          border: 1px solid rgba(234, 179, 8, 0.5);
          box-shadow: 0 4px 12px rgba(13, 59, 56, 0.18);
        }

        /* Center Form Container */
        .ov-form-box {
          width: 100%;
          max-width: 460px;
          margin: 28px auto;
          animation: stageRise 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both;
        }

        @keyframes stageRise {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .ov-kicker {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: var(--gold);
          margin-bottom: 12px;
        }

        .ov-form-box h1 {
          font-size: 38px;
          font-weight: 800;
          letter-spacing: -1.4px;
          line-height: 1.08;
          color: var(--ink);
          margin-bottom: 12px;
        }

        .ov-form-box h1 span {
          color: var(--teal);
        }

        .ov-desc {
          font-size: 14px;
          line-height: 1.65;
          color: var(--steel);
          margin-bottom: 16px;
        }

        .ov-email-tag {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 8px 16px;
          border-radius: 14px;
          background: #FFFFFF;
          border: 1.5px solid rgba(13, 59, 56, 0.14);
          color: var(--teal);
          font-size: 13.5px;
          font-weight: 700;
          box-shadow: 0 6px 16px rgba(13, 59, 56, 0.05);
          word-break: break-all;
        }

        /* 6-Digit Sculpted OTP Matrix */
        .ov-otp-matrix {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 11px;
          margin: 28px 0 14px;
        }

        .ov-digit {
          width: 100%;
          min-width: 0;
          height: 66px;
          border-radius: 18px;
          border: 1.5px solid #DCD9D0;
          background: #FFFFFF;
          text-align: center;
          font-family: inherit;
          font-size: 25px;
          font-weight: 800;
          color: var(--ink);
          outline: none;
          box-shadow: 0 4px 12px rgba(20, 20, 19, 0.03);
          transition: all 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .ov-digit:hover {
          border-color: var(--teal);
          transform: translateY(-2px);
        }

        .ov-digit:focus {
          border-color: var(--teal);
          box-shadow:
            0 12px 24px -6px rgba(13, 59, 56, 0.2),
            0 0 0 3px rgba(234, 179, 8, 0.35);
          transform: translateY(-5px) scale(1.04);
        }

        .ov-digit.active-val {
          border-color: var(--gold-bright);
          background: linear-gradient(180deg, #FFFFFF 0%, #FEFCE8 100%);
          color: var(--teal);
          animation: digitPop 0.32s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        @keyframes digitPop {
          0%   { transform: scale(0.88); }
          60%  { transform: scale(1.08); }
          100% { transform: scale(1); }
        }

        /* Ready Status Bar */
        .ov-ready-bar {
          min-height: 26px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
          font-size: 12px;
          font-weight: 600;
          color: var(--muted);
        }

        .ov-ready-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--emerald);
          font-weight: 700;
          animation: fadeInScale 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }

        @keyframes fadeInScale {
          from { opacity: 0; transform: scale(0.85); }
          to   { opacity: 1; transform: scale(1); }
        }

        /* Luxury Pill CTA Button */
        .ov-cta {
          position: relative;
          width: 100%;
          height: 62px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 9px 0 30px;
          border: 1px solid rgba(234, 179, 8, 0.4);
          border-radius: 999px;
          background: linear-gradient(135deg, var(--teal) 0%, var(--teal-mid) 100%);
          color: #FFFFFF;
          font-family: inherit;
          font-size: 15.5px;
          font-weight: 700;
          cursor: pointer;
          overflow: hidden;
          box-shadow: 0 18px 36px -12px rgba(13, 59, 56, 0.45);
          transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .ov-cta::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .ov-cta:hover:not(:disabled)::before { transform: translateX(0); }

        .ov-cta:hover:not(:disabled) {
          transform: translateY(-3px);
          color: var(--ink);
          border-color: var(--gold-bright);
          box-shadow: 0 22px 44px -12px rgba(217, 119, 6, 0.5);
        }

        .ov-cta:disabled {
          opacity: 0.75;
          cursor: not-allowed;
        }

        .ov-cta > * { position: relative; z-index: 1; }

        .ov-cta-orb {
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

        .ov-cta:hover:not(:disabled) .ov-cta-orb {
          background: var(--teal);
          color: var(--gold-bright);
          transform: rotate(-45deg) scale(1.06);
        }

        .ov-spin { animation: dialSpin 1s linear infinite; }

        /* Resend Card with SVG Ring Timer */
        .ov-resend-card {
          margin-top: 24px;
          padding: 14px 18px;
          border-radius: 18px;
          background: #FFFFFF;
          border: 1px solid rgba(13, 59, 56, 0.1);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .ov-resend-left {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          color: var(--steel);
          font-weight: 500;
        }

        .ov-timer-ring {
          position: relative;
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .ov-timer-ring svg {
          transform: rotate(-90deg);
        }

        .ov-timer-num {
          position: absolute;
          font-size: 10px;
          font-weight: 800;
          color: var(--teal);
        }

        .ov-resend-trigger {
          padding: 8px 16px;
          border-radius: 999px;
          border: 1.5px solid var(--teal);
          background: var(--teal);
          color: #FFFFFF;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .ov-resend-trigger:hover:not(:disabled) {
          background: var(--gold-bright);
          border-color: var(--gold-bright);
          color: var(--ink);
        }

        .ov-resend-trigger:disabled {
          background: transparent;
          border-color: #E2DFD7;
          color: var(--muted);
          cursor: not-allowed;
        }

        /* Studio Bottom Link */
        .ov-studio-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 13px;
          color: var(--muted);
          border-top: 1px solid rgba(13, 59, 56, 0.08);
          padding-top: 16px;
        }

        .ov-reg-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--teal);
          font-weight: 700;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .ov-reg-link:hover { color: var(--gold); }

        /* ================= RESPONSIVE ================= */
        @media (max-width: 960px) {
          .ov-layout {
            grid-template-columns: 1fr;
          }

          .ov-vault {
            padding: 28px 24px;
          }

          .ov-vault-center {
            margin: 20px 0 10px;
          }

          .ov-vault-center h2 {
            font-size: 28px;
          }

          .ov-dial,
          .ov-vault-footer {
            display: none;
          }

          .ov-studio {
            padding: 28px 22px;
          }
        }

        @media (max-width: 480px) {
          .ov-steps { display: none; }
          .ov-form-box h1 { font-size: 30px; }
          .ov-otp-matrix { gap: 7px; }
          .ov-digit { height: 54px; border-radius: 13px; font-size: 21px; }
          .ov-resend-card { flex-direction: column; align-items: stretch; text-align: center; }
          .ov-resend-left { justify-content: center; }
        }
      `}</style>

      <div className="ov-layout">
        {/* LEFT INTERACTIVE SECURITY VAULT */}
        <aside className="ov-vault">
          <div className="ov-vault-grid"></div>
          <div className="ov-dial">
            <div className="ov-dial-ring"></div>
            <div className="ov-dial-ring r2"></div>
            <div className="ov-dial-ring r3"></div>
          </div>

          <Link to="/" className="ov-brand">
            <div className="ov-brand-badge">
              <svg
                width="20"
                height="20"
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
            Fix<span>Near</span>.
          </Link>

          <div className="ov-vault-center">
            <div className="ov-shield-orb">
              <svg
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>

            <h2>
              Final step to <em>unlock</em> your doorstep service.
            </h2>
            <p>
              We verify every FixNear member to ensure safe, transparent, and
              priority technician dispatch for your AC, refrigerator, and home
              appliances.
            </p>

            {/* Live Interactive OTP Progress Telemetry */}
            <div className="ov-telemetry-card">
              <div className="ov-tel-top">
                <span>Code Progress ({filledCount}/6)</span>
                <span className="ov-tel-status">
                  <i></i>
                  {isComplete ? "Ready to Verify" : "Awaiting Digits"}
                </span>
              </div>
              <div className="ov-tel-bars">
                {otp.map((d, idx) => (
                  <div
                    key={idx}
                    className={`ov-tel-seg ${d ? "filled" : ""}`}
                  ></div>
                ))}
              </div>
            </div>
          </div>

          <div className="ov-vault-footer">
            <span>256-Bit Encrypted Verification</span>
            <span>© 2026 FixNear</span>
          </div>
        </aside>

        {/* RIGHT STUDIO VERIFICATION PANEL */}
        <main className="ov-studio">
          <div className="ov-studio-top">
            <Link to="/" className="ov-nav-pill">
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
              Back to Home
            </Link>

            <div className="ov-steps">
              <span className="ov-step done">✓ Details</span>
              <span className="ov-step active">2. Verify OTP</span>
              <span className="ov-step">3. Done</span>
            </div>
          </div>

          <div className="ov-form-box">
            <div className="ov-kicker">Identity Check</div>
            <h1>
              Enter <span>6-digit</span> code.
            </h1>
            <p className="ov-desc">
              We've dispatched a one-time verification code to your email:
            </p>

            <div className="ov-email-tag">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#D97706"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              {email}
            </div>

            <form onSubmit={handleVerify}>
              <div className="ov-otp-matrix">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    className={`ov-digit ${digit ? "active-val" : ""}`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(e.target.value, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onPaste={handlePaste}
                    aria-label={`OTP digit ${index + 1}`}
                  />
                ))}
              </div>

              <div className="ov-ready-bar">
                <span>Tip: You can paste the full 6-digit code directly.</span>
                {isComplete && (
                  <span className="ov-ready-badge">✓ Complete</span>
                )}
              </div>

              <button
                type="submit"
                className="ov-cta"
                disabled={loading || isResending}
              >
                <span>{loading ? "Verifying..." : "Verify & Continue"}</span>
                <span className="ov-cta-orb">
                  {loading ? (
                    <svg
                      className="ov-spin"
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

            {/* RESEND WITH CIRCULAR SVG TIMER */}
            <div className="ov-resend-card">
              <div className="ov-resend-left">
                {timer > 0 && (
                  <div className="ov-timer-ring">
                    <svg width="34" height="34" viewBox="0 0 34 34">
                      <circle
                        cx="17"
                        cy="17"
                        r="14"
                        fill="none"
                        stroke="#E5E7EB"
                        strokeWidth="3"
                      />
                      <circle
                        cx="17"
                        cy="17"
                        r="14"
                        fill="none"
                        stroke="#D97706"
                        strokeWidth="3"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringOffset}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="ov-timer-num">{timer}s</span>
                  </div>
                )}
                <span>Didn't receive the code?</span>
              </div>

              <button
                type="button"
                className="ov-resend-trigger"
                onClick={handleResend}
                disabled={timer > 0 || isResending}
              >
                {isResending
                  ? "Sending..."
                  : timer > 0
                    ? `Wait ${timer}s`
                    : "Resend OTP"}
              </button>
            </div>
          </div>

          <div className="ov-studio-bottom">
            <span>Entered wrong email address?</span>
            <Link to="/register" className="ov-reg-link">
              ← Back to registration
            </Link>
          </div>
        </main>
      </div>
    </>
  );
};
