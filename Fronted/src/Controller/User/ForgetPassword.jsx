import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { ForgotPasswordThunk } from "../../Store/User/userApi";
import toast from "react-hot-toast";

export const ForgetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const { loading } = useSelector((state) => state.userReducer);

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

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
        })
      ).unwrap();

      toast.success(
        result.message || "Password reset OTP request submitted!"
      );

      navigate("/reset-password", {
        state: { email: normalizedEmail },
      });
    } catch (error) {
      toast.error(
        error?.message || "Unable to process request. Please try again."
      );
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

        .fp-spotlight-page {
          min-height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px 16px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          background: radial-gradient(circle at 15% 15%, #e0f2fe 0%, #f8fafc 45%, #ecfdf5 100%);
          position: relative;
          overflow: hidden;
        }

        /* Animated Dot Grid Background */
        .fp-dot-pattern {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(#cbd5e1 1.2px, transparent 1.2px);
          background-size: 28px 28px;
          opacity: 0.45;
          z-index: 0;
          animation: panGrid 25s linear infinite;
        }

        @keyframes panGrid {
          0% { background-position: 0 0; }
          100% { background-position: 56px 56px; }
        }

        /* Floating Soft Glows */
        .fp-glow-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(75px);
          z-index: 0;
          animation: floatGlow 10s ease-in-out infinite alternate;
        }

        .glow-teal {
          width: 360px;
          height: 360px;
          background: rgba(16, 185, 129, 0.16);
          top: -80px;
          right: -60px;
        }

        .glow-sky {
          width: 380px;
          height: 380px;
          background: rgba(14, 165, 233, 0.18);
          bottom: -90px;
          left: -70px;
          animation-delay: -3s;
        }

        @keyframes floatGlow {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(-25px, 25px) scale(1.1); }
        }

        /* Top Navigation Bar (Left Arrow + Home Icon & Brand) */
        .fp-top-header {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 520px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 18px;
          animation: dropDown 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @keyframes dropDown {
          from { opacity: 0; transform: translateY(-16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .fp-home-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 16px;
          border-radius: 999px;
          background: #ffffff;
          border: 1.5px solid #e2e8f0;
          color: #1e293b;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
          transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .fp-home-pill:hover {
          border-color: #0ea5e9;
          color: #0284c7;
          transform: translateX(-4px);
          box-shadow: 0 8px 20px rgba(14, 165, 233, 0.14);
        }

        .fp-home-pill .arrow-svg {
          transition: transform 0.3s ease;
        }

        .fp-home-pill:hover .arrow-svg {
          transform: translateX(-4px);
        }

        .fp-home-pill .home-svg {
          color: #0ea5e9;
          transition: transform 0.3s ease;
        }

        .fp-home-pill:hover .home-svg {
          transform: scale(1.15);
        }

        .fp-mini-brand {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 20px;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.5px;
        }

        .fp-mini-brand span {
          color: #0ea5e9;
        }

        /* Main Spotlight Card */
        .fp-center-card {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 520px;
          background: #ffffff;
          border-radius: 32px;
          border: 1.5px solid #e2e8f0;
          padding: 40px 38px 36px;
          box-shadow:
            0 25px 60px rgba(14, 165, 233, 0.1),
            0 6px 18px rgba(15, 23, 42, 0.04);
          animation: popCard 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @keyframes popCard {
          0% { opacity: 0; transform: translateY(32px) scale(0.95); }
          70% { opacity: 1; transform: translateY(-3px) scale(1.005); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }

        /* Top Accent Strip */
        .fp-card-accent {
          position: absolute;
          top: 0;
          left: 36px;
          right: 36px;
          height: 4px;
          border-radius: 0 0 8px 8px;
          background: linear-gradient(90deg, #0ea5e9, #10b981, #3b82f6);
          background-size: 200% auto;
          animation: gradientShift 4s linear infinite;
        }

        @keyframes gradientShift {
          0% { background-position: 0% center; }
          100% { background-position: 200% center; }
        }

        /* Animated Orbiting Key Emblem */
        .fp-emblem-stage {
          position: relative;
          width: 88px;
          height: 88px;
          margin: 0 auto 22px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .fp-emblem-ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 2px dashed #7dd3fc;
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
          background: #10b981;
          box-shadow: 0 0 8px #10b981;
        }

        @keyframes spinEmblem {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .fp-emblem-core {
          width: 64px;
          height: 64px;
          border-radius: 22px;
          background: linear-gradient(135deg, #e0f2fe 0%, #d1fae5 100%);
          border: 1.5px solid #bae6fd;
          color: #0284c7;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 10px 22px rgba(14, 165, 233, 0.16);
          animation: corePulse 3s ease-in-out infinite;
        }

        @keyframes corePulse {
          0%, 100% { transform: scale(1) rotate(0deg); }
          50% { transform: scale(1.06) rotate(-4deg); }
        }

        /* 3-Step Visual Recovery Bar */
        .fp-stepper {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-bottom: 24px;
        }

        .fp-step-pill {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 5px 11px;
          border-radius: 999px;
          font-size: 11.5px;
          font-weight: 700;
          background: #f1f5f9;
          color: #64748b;
        }

        .fp-step-pill.active {
          background: #e0f2fe;
          color: #0284c7;
          border: 1px solid #bae6fd;
        }

        .fp-step-line {
          width: 18px;
          height: 2px;
          background: #e2e8f0;
          border-radius: 2px;
        }

        /* Heading */
        .fp-title-center {
          text-align: center;
          margin-bottom: 28px;
        }

        .fp-title-center h2 {
          font-size: 28px;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 8px;
          letter-spacing: -0.5px;
        }

        .fp-title-center p {
          font-size: 14px;
          line-height: 1.65;
          color: #64748b;
          max-width: 390px;
          margin: 0 auto;
        }

        /* Form Input with Live Valid Checkmark */
        .fp-form-group {
          margin-bottom: 22px;
        }

        .fp-form-group label {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 13px;
          font-weight: 700;
          color: #334155;
          margin-bottom: 8px;
        }

        .fp-input-shell {
          position: relative;
          display: flex;
          align-items: center;
        }

        .fp-mail-icon {
          position: absolute;
          left: 16px;
          color: #94a3b8;
          display: flex;
          align-items: center;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          pointer-events: none;
        }

        .fp-email-input {
          width: 100%;
          height: 55px;
          padding: 0 46px 0 46px;
          border-radius: 16px;
          border: 1.5px solid #e2e8f0;
          background: #f8fafc;
          color: #0f172a;
          font-size: 14.5px;
          font-family: inherit;
          outline: none;
          transition: all 0.25s ease;
        }

        .fp-email-input::placeholder {
          color: #94a3b8;
        }

        .fp-email-input:hover {
          border-color: #cbd5e1;
          background: #ffffff;
        }

        .fp-email-input:focus {
          border-color: #0ea5e9;
          background: #ffffff;
          box-shadow: 0 0 0 4px rgba(14, 165, 233, 0.14);
        }

        .fp-input-shell:focus-within .fp-mail-icon {
          color: #0ea5e9;
          transform: scale(1.16) rotate(-5deg);
        }

        .fp-valid-check {
          position: absolute;
          right: 15px;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #dcfce7;
          color: #16a34a;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: popCheck 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }

        @keyframes popCheck {
          from { opacity: 0; transform: scale(0.4); }
          to { opacity: 1; transform: scale(1); }
        }

        /* Submit Button */
        .fp-otp-btn {
          position: relative;
          width: 100%;
          height: 55px;
          border: none;
          border-radius: 16px;
          background: linear-gradient(135deg, #0284c7 0%, #0ea5e9 55%, #10b981 100%);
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
          box-shadow: 0 12px 26px rgba(14, 165, 233, 0.28);
          transition: all 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .fp-otp-btn::before {
          content: "";
          position: absolute;
          top: 0;
          left: -120%;
          width: 65%;
          height: 100%;
          background: linear-gradient(
            120deg,
            transparent,
            rgba(255, 255, 255, 0.4),
            transparent
          );
          transition: left 0.65s ease;
        }

        .fp-otp-btn:hover::before {
          left: 140%;
        }

        .fp-otp-btn:hover {
          background-position: right center;
          transform: translateY(-2px);
          box-shadow: 0 16px 32px rgba(14, 165, 233, 0.36);
        }

        .fp-otp-btn:hover .plane-icon {
          transform: translate(3px, -3px);
        }

        .plane-icon {
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .fp-otp-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        .fp-btn-spin {
          width: 19px;
          height: 19px;
          border: 2.5px solid rgba(255, 255, 255, 0.35);
          border-top-color: #ffffff;
          border-radius: 50%;
          animation: fpSpinLoader 0.7s linear infinite;
        }

        @keyframes fpSpinLoader {
          to { transform: rotate(360deg); }
        }

        /* Bottom Back to Login Bar */
        .fp-card-footer {
          margin-top: 24px;
          padding-top: 20px;
          border-top: 1px solid #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .fp-back-login-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #475569;
          font-size: 13.5px;
          font-weight: 700;
          text-decoration: none;
          padding: 8px 16px;
          border-radius: 12px;
          transition: all 0.25s ease;
        }

        .fp-back-login-btn:hover {
          color: #0284c7;
          background: #f0f9ff;
        }

        .fp-back-login-btn svg {
          transition: transform 0.25s ease;
        }

        .fp-back-login-btn:hover svg {
          transform: translateX(-4px);
        }

        @media (max-width: 480px) {
          .fp-center-card {
            padding: 32px 22px 28px;
            border-radius: 24px;
          }

          .fp-title-center h2 {
            font-size: 24px;
          }

          .fp-stepper {
            gap: 5px;
          }

          .fp-step-pill {
            font-size: 10.5px;
            padding: 4px 8px;
          }
        }
      `}</style>

      <div className="fp-spotlight-page">
        <div className="fp-dot-pattern"></div>
        <div className="fp-glow-orb glow-teal"></div>
        <div className="fp-glow-orb glow-sky"></div>

        {/* TOP BAR: LEFT ARROW + HOME ICON & BRAND */}
        <div className="fp-top-header">
          <Link to="/" className="fp-home-pill">
            <svg className="arrow-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
            <svg className="home-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            Back to Home
          </Link>

          <div className="fp-mini-brand">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            Fix<span>Near</span>.
          </div>
        </div>

        {/* CENTERED SPOTLIGHT CARD */}
        <div className="fp-center-card">
          <div className="fp-card-accent"></div>

          {/* Animated Orbiting Key Emblem */}
          <div className="fp-emblem-stage">
            <div className="fp-emblem-ring"></div>
            <div className="fp-emblem-core">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
              </svg>
            </div>
          </div>

          {/* 3-Step Recovery Progress */}
          <div className="fp-stepper">
            <div className="fp-step-pill active">1. Email</div>
            <div className="fp-step-line"></div>
            <div className="fp-step-pill">2. Verify OTP</div>
            <div className="fp-step-line"></div>
            <div className="fp-step-pill">3. New Password</div>
          </div>

          <div className="fp-title-center">
            <h2>Forgot Password?</h2>
            <p>
              No worries! Enter your registered FixNear email below and we'll send you a 6-digit OTP to reset your password.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="fp-form-group">
              <label htmlFor="forgot-email">
                <span>Registered Email Address</span>
              </label>
              <div className="fp-input-shell">
                <span className="fp-mail-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>

                <input
                  id="forgot-email"
                  type="email"
                  className="fp-email-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />

                {isEmailValid && (
                  <span className="fp-valid-check" title="Valid email format">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="fp-otp-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="fp-btn-spin"></span>
                  Sending OTP...
                </>
              ) : (
                <>
                  Send Reset OTP
                  <svg className="plane-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </>
              )}
            </button>
          </form>

          <div className="fp-card-footer">
            <Link to="/login" className="fp-back-login-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};