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
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const inputRefs = useRef([]);

  const { loading } = useSelector((state) => state.userReducer);

  // Subtle 3D interactive tilt for the left showcase card
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    setTilt({ x, y });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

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

      // Clear previous OTP
      setOtp(["", "", "", "", "", ""]);

      // Restart countdown after successful API response
      setTimer(60);

      // Focus first input
      inputRefs.current[0]?.focus();
    } catch (error) {
      toast.error(error?.message || "Unable to resend OTP");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        .fn-wrapper {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          background: linear-gradient(125deg, #eef6ff 0%, #ffffff 48%, #f3f0ff 100%);
          position: relative;
          overflow: hidden;
        }

        /* Animated Floating Background Shapes */
        .fn-bg-shape {
          position: absolute;
          border-radius: 50%;
          filter: blur(65px);
          z-index: 0;
          animation: auroraDrift 11s infinite alternate ease-in-out;
        }

        .shape-1 {
          width: 420px;
          height: 420px;
          background: rgba(59, 130, 246, 0.22);
          top: -110px;
          left: -90px;
        }

        .shape-2 {
          width: 380px;
          height: 380px;
          background: rgba(99, 102, 241, 0.2);
          bottom: -100px;
          right: -70px;
          animation-delay: -4s;
        }

        .shape-3 {
          width: 240px;
          height: 240px;
          background: rgba(14, 165, 233, 0.18);
          top: 60%;
          left: 12%;
          animation-duration: 14s;
        }

        @keyframes auroraDrift {
          0% { transform: translate(0, 0) scale(1) rotate(0deg); }
          50% { transform: translate(35px, -30px) scale(1.1) rotate(8deg); }
          100% { transform: translate(-20px, 25px) scale(0.95) rotate(-5deg); }
        }

        /* Floating Micro Particles in Background */
        .fn-float-badge {
          position: absolute;
          z-index: 1;
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(37, 99, 235, 0.14);
          box-shadow: 0 10px 25px rgba(37, 99, 235, 0.08);
          border-radius: 16px;
          padding: 10px 14px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 700;
          color: #1e3a8a;
          pointer-events: none;
        }

        .badge-top-right {
          top: 34px;
          right: 45px;
          animation: bobbing 4.5s ease-in-out infinite;
        }

        .badge-bottom-left {
          bottom: 34px;
          left: 45px;
          animation: bobbing 5.2s ease-in-out infinite reverse;
        }

        @keyframes bobbing {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(2deg); }
        }

        /* Main Card with Spring Entrance */
        .fn-card-shell {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 1080px;
          display: grid;
          grid-template-columns: 1.02fr 0.98fr;
          background: rgba(255, 255, 255, 0.96);
          border-radius: 30px;
          border: 1.5px solid #e2e8f0;
          box-shadow:
            0 28px 70px rgba(37, 99, 235, 0.11),
            0 8px 20px rgba(15, 23, 42, 0.04);
          overflow: hidden;
          animation: springCardIn 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @keyframes springCardIn {
          0% {
            opacity: 0;
            transform: translateY(40px) scale(0.94);
          }
          70% {
            opacity: 1;
            transform: translateY(-4px) scale(1.005);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        /* Left Interactive Animated Showcase */
        .fn-left-hero {
          padding: 46px 42px;
          background: linear-gradient(145deg, #2563eb 0%, #3b82f6 45%, #0ea5e9 100%);
          color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
          perspective: 1000px;
        }

        .fn-left-hero::before {
          content: "";
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.18), transparent 55%);
          animation: sweepGlow 9s ease-in-out infinite alternate;
          pointer-events: none;
        }

        @keyframes sweepGlow {
          0% { transform: translate(-10%, -10%); }
          100% { transform: translate(12%, 12%); }
        }

        /* Orbiting Rings */
        .fn-orbit {
          position: absolute;
          border-radius: 50%;
          border: 1.5px dashed rgba(255, 255, 255, 0.22);
          pointer-events: none;
        }

        .orbit-1 {
          width: 320px;
          height: 320px;
          right: -120px;
          bottom: -120px;
          animation: rotateOrbit 22s linear infinite;
        }

        .orbit-2 {
          width: 210px;
          height: 210px;
          right: -65px;
          bottom: -65px;
          border-style: solid;
          border-color: rgba(255, 255, 255, 0.15);
          animation: rotateOrbit 15s linear infinite reverse;
        }

        @keyframes rotateOrbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .fn-logo-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 27px;
          font-weight: 800;
          letter-spacing: -0.6px;
          position: relative;
          z-index: 2;
        }

        .fn-logo-box {
          width: 46px;
          height: 46px;
          border-radius: 15px;
          background: rgba(255, 255, 255, 0.22);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
          animation: wrenchWiggle 3.5s ease-in-out infinite;
        }

        @keyframes wrenchWiggle {
          0%, 100% { transform: rotate(0deg) scale(1); }
          25% { transform: rotate(-10deg) scale(1.06); }
          50% { transform: rotate(8deg) scale(1.06); }
          75% { transform: rotate(-4deg) scale(1); }
        }

        .fn-logo-wrap span {
          color: #bae6fd;
        }

        /* 3D Interactive Card Inside Left Panel */
        .fn-tilt-stage {
          margin: 30px 0;
          position: relative;
          z-index: 2;
          transition: transform 0.2s ease-out;
        }

        .fn-live-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.18);
          border: 1px solid rgba(255, 255, 255, 0.3);
          padding: 6px 14px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 18px;
          backdrop-filter: blur(6px);
        }

        .fn-pulse-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #4ade80;
          box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.7);
          animation: dotPulse 1.8s infinite;
        }

        @keyframes dotPulse {
          0% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.7); }
          70% { box-shadow: 0 0 0 9px rgba(74, 222, 128, 0); }
          100% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0); }
        }

        .fn-tilt-stage h1 {
          font-size: 36px;
          line-height: 1.22;
          font-weight: 800;
          margin-bottom: 14px;
          letter-spacing: -0.6px;
        }

        .fn-tilt-stage p {
          font-size: 14.5px;
          line-height: 1.7;
          color: #e0f2fe;
          max-width: 380px;
        }

        /* Animated Floating Feature Cards */
        .fn-cards-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          margin-top: 28px;
        }

        .fn-glass-tile {
          background: rgba(255, 255, 255, 0.15);
          border: 1px solid rgba(255, 255, 255, 0.28);
          backdrop-filter: blur(10px);
          border-radius: 18px;
          padding: 15px;
          display: flex;
          align-items: center;
          gap: 12px;
          transition: all 0.35s cubic-bezier(0.22, 1, 0.36, 1);
          animation: tileFloat 4s ease-in-out infinite;
        }

        .fn-glass-tile:nth-child(2) {
          animation-delay: -2s;
        }

        @keyframes tileFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }

        .fn-glass-tile:hover {
          transform: translateY(-6px) scale(1.03);
          background: rgba(255, 255, 255, 0.25);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);
        }

        .fn-tile-icon {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: #ffffff;
          color: #2563eb;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        }

        .fn-glass-tile h4 {
          font-size: 13.5px;
          font-weight: 700;
          color: #ffffff;
        }

        .fn-glass-tile span {
          font-size: 11.5px;
          color: #e0f2fe;
        }

        .fn-left-footer {
          font-size: 12px;
          color: #bae6fd;
          position: relative;
          z-index: 2;
        }

        /* Right Form Side */
        .fn-right-form {
          padding: 40px 48px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          background: #ffffff;
          position: relative;
          z-index: 5;
        }

        /* Back to Home Button (Left Arrow + Home Icon) */
        .fn-nav-header {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          margin-bottom: 24px;
        }

        .fn-back-home {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 16px;
          border-radius: 14px;
          background: #f8fafc;
          border: 1.5px solid #cbd5e1;
          color: #1e293b;
          font-size: 13.5px;
          font-weight: 700;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
        }

        .fn-back-home svg {
          display: inline-block;
          flex-shrink: 0;
        }

        .fn-back-home:hover {
          background: #eff6ff;
          border-color: #3b82f6;
          color: #2563eb;
          transform: translateX(-4px);
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.14);
        }

        .fn-back-home .icon-left-arrow {
          color: #2563eb;
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .fn-back-home:hover .icon-left-arrow {
          transform: translateX(-4px);
        }

        .fn-back-home .icon-home {
          color: #2563eb;
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .fn-back-home:hover .icon-home {
          transform: scale(1.18);
        }

        /* Cascading Form Entrance Animations */
        .cascade-1 { opacity: 0; animation: cascadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.15s forwards; }
        .cascade-2 { opacity: 0; animation: cascadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.25s forwards; }
        .cascade-3 { opacity: 0; animation: cascadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.35s forwards; }
        .cascade-4 { opacity: 0; animation: cascadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.45s forwards; }

        @keyframes cascadeIn {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .fn-header-block {
          margin-bottom: 24px;
        }

        .fn-header-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 10px;
          background: #eff6ff;
          color: #2563eb;
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 10px;
        }

        .fn-header-block h2 {
          font-size: 30px;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 8px;
          letter-spacing: -0.5px;
        }

        .fn-header-block p {
          font-size: 14px;
          line-height: 1.65;
          color: #64748b;
        }

        .fn-email-pill {
          display: inline-block;
          margin-top: 6px;
          padding: 5px 12px;
          border-radius: 10px;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          color: #2563eb;
          font-weight: 700;
          font-size: 13.5px;
          word-break: break-all;
        }

        /* 6-Digit OTP Boxes */
        .fn-otp-grid {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 10px;
          margin: 26px 0 28px;
        }

        .fn-otp-box {
          width: 100%;
          min-width: 0;
          height: 60px;
          border-radius: 15px;
          border: 1.5px solid #cbd5e1;
          background: #f8fafc;
          text-align: center;
          font-size: 24px;
          font-weight: 800;
          font-family: inherit;
          color: #2563eb;
          outline: none;
          transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .fn-otp-box:hover {
          border-color: #93c5fd;
          background: #ffffff;
        }

        .fn-otp-box:focus {
          border-color: #2563eb;
          background: #ffffff;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.14);
          transform: translateY(-3px) scale(1.03);
        }

        .fn-otp-box.has-digit {
          border-color: #3b82f6;
          background: #eff6ff;
        }

        /* Animated Liquid Shimmer Submit Button */
        .fn-submit-action {
          position: relative;
          width: 100%;
          height: 55px;
          border: none;
          border-radius: 15px;
          background: linear-gradient(135deg, #2563eb 0%, #3b82f6 50%, #0ea5e9 100%);
          background-size: 200% auto;
          color: #ffffff;
          font-size: 15.5px;
          font-weight: 700;
          font-family: inherit;
          cursor: pointer;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          box-shadow: 0 12px 26px rgba(37, 99, 235, 0.3);
          transition: all 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .fn-submit-action::before {
          content: "";
          position: absolute;
          top: 0;
          left: -120%;
          width: 65%;
          height: 100%;
          background: linear-gradient(
            120deg,
            transparent,
            rgba(255, 255, 255, 0.42),
            transparent
          );
          transition: left 0.65s ease;
        }

        .fn-submit-action:hover::before {
          left: 140%;
        }

        .fn-submit-action:hover:not(:disabled) {
          background-position: right center;
          transform: translateY(-3px);
          box-shadow: 0 16px 32px rgba(37, 99, 235, 0.4);
        }

        .fn-submit-action:active:not(:disabled) {
          transform: translateY(0px) scale(0.99);
        }

        .fn-submit-action .submit-arrow {
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .fn-submit-action:hover:not(:disabled) .submit-arrow {
          transform: translateX(5px);
        }

        .fn-submit-action:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        .fn-spin-ring {
          width: 19px;
          height: 19px;
          border: 2.5px solid rgba(255, 255, 255, 0.35);
          border-top-color: #ffffff;
          border-radius: 50%;
          animation: spinRing 0.7s linear infinite;
        }

        @keyframes spinRing {
          to { transform: rotate(360deg); }
        }

        /* Resend Section */
        .fn-resend-row {
          text-align: center;
          margin-top: 24px;
          font-size: 13.5px;
          color: #64748b;
        }

        .fn-resend-btn {
          border: none;
          background: transparent;
          color: #2563eb;
          font-weight: 700;
          font-size: 13.5px;
          font-family: inherit;
          cursor: pointer;
          margin-left: 4px;
          transition: color 0.2s ease;
        }

        .fn-resend-btn:hover:not(:disabled) {
          color: #1d4ed8;
          text-decoration: underline;
        }

        .fn-resend-btn:disabled {
          color: #94a3b8;
          cursor: not-allowed;
        }

        .fn-register-row {
          text-align: center;
          margin-top: 16px;
          font-size: 13.5px;
        }

        .fn-register-row a {
          color: #475569;
          font-weight: 700;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 14px;
          border-radius: 10px;
          transition: all 0.25s ease;
        }

        .fn-register-row a:hover {
          color: #2563eb;
          background: #eff6ff;
          transform: translateX(-3px);
        }

        /* Responsive */
        @media (max-width: 900px) {
          .fn-float-badge {
            display: none;
          }

          .fn-card-shell {
            grid-template-columns: 1fr;
            max-width: 490px;
          }

          .fn-left-hero {
            padding: 32px;
          }

          .fn-tilt-stage {
            margin: 18px 0 0;
          }

          .fn-tilt-stage h1 {
            font-size: 26px;
          }

          .fn-cards-row,
          .fn-left-footer {
            display: none;
          }

          .fn-right-form {
            padding: 34px 28px;
          }
        }

        @media (max-width: 450px) {
          .fn-wrapper {
            padding: 14px;
          }

          .fn-right-form {
            padding: 26px 18px;
          }

          .fn-otp-grid {
            gap: 6px;
          }

          .fn-otp-box {
            height: 52px;
            border-radius: 11px;
            font-size: 20px;
          }

          .fn-header-block h2 {
            font-size: 25px;
          }
        }
      `}</style>

      <div className="fn-wrapper">
        {/* Soft Pastel Aurora Blobs */}
        <div className="fn-bg-shape shape-1"></div>
        <div className="fn-bg-shape shape-2"></div>
        <div className="fn-bg-shape shape-3"></div>

        {/* Floating Decorative Badges */}
        <div className="fn-float-badge badge-top-right">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          Verified Account Protection
        </div>

        <div className="fn-float-badge badge-bottom-left">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          Instant 6-Digit Verification
        </div>

        <div className="fn-card-shell">
          {/* LEFT INTERACTIVE SHOWCASE */}
          <div
            className="fn-left-hero"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <div className="fn-orbit orbit-1"></div>
            <div className="fn-orbit orbit-2"></div>

            <div>
              <div className="fn-logo-wrap">
                <div className="fn-logo-box">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                  </svg>
                </div>
                Fix<span>Near</span>.
              </div>

              <div
                className="fn-tilt-stage"
                style={{
                  transform: `rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
                }}
              >
                <div className="fn-live-pill">
                  <span className="fn-pulse-dot"></span>
                  Final Step Verification
                </div>

                <h1>One step away from getting started.</h1>
                <p>
                  Verify your email address and join FixNear. Your trusted home
                  repair solution is just a moment away.
                </p>

                <div className="fn-cards-row">
                  <div className="fn-glass-tile">
                    <div className="fn-tile-icon">
                      <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </div>
                    <div>
                      <h4>Check Inbox</h4>
                      <span>6-digit OTP sent</span>
                    </div>
                  </div>

                  <div className="fn-glass-tile">
                    <div className="fn-tile-icon">
                      <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                    </div>
                    <div>
                      <h4>Ready to Book</h4>
                      <span>Instant access</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="fn-left-footer">
              © 2026 FixNear. All rights reserved.
            </div>
          </div>

          {/* RIGHT LIGHT FORM */}
          <div className="fn-right-form">
            {/* TOP BAR WITH LEFT ARROW + HOME ICON */}
            <div className="fn-nav-header">
              <Link to="/" className="fn-back-home">
                <svg
                  className="icon-left-arrow"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="19" y1="12" x2="5" y2="12" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
                <svg
                  className="icon-home"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                <span>Back to Home</span>
              </Link>
            </div>

            <div className="fn-header-block cascade-1">
              <div className="fn-header-badge">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                Email Verification
              </div>
              <h2>Verify your email</h2>
              <p>
                We've sent a 6-digit verification code to
                <br />
                <span className="fn-email-pill">{email}</span>
              </p>
            </div>

            <form onSubmit={handleVerify}>
              <div className="fn-otp-grid cascade-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    className={`fn-otp-box ${digit ? "has-digit" : ""}`}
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

              <div className="cascade-3">
                <button
                  type="submit"
                  className="fn-submit-action"
                  disabled={loading || isResending}
                >
                  {loading ? (
                    <>
                      <span className="fn-spin-ring"></span>
                      Verifying...
                    </>
                  ) : (
                    <>
                      Verify & Continue
                      <svg
                        className="submit-arrow"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 12h14" />
                        <path d="m12 5 7 7-7 7" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* RESEND OTP */}
            <div className="fn-resend-row cascade-4">
              Didn't receive the code?
              <button
                type="button"
                className="fn-resend-btn"
                onClick={handleResend}
                disabled={timer > 0 || isResending}
              >
                {isResending
                  ? "Sending..."
                  : timer > 0
                    ? `Resend in ${timer}s`
                    : "Resend OTP"}
              </button>
            </div>

            <div className="fn-register-row cascade-4">
              <Link to="/register">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="19" y1="12" x2="5" y2="12" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
                Back to registration
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
