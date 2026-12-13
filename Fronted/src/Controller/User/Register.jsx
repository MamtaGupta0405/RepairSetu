import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { RegisterThunk } from "../../Store/User/userApi";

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
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const passwordsMatch =
    formData.confirmPassword && formData.password === formData.confirmPassword;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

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
          top: 28px;
          right: 40px;
          animation: bobbing 4.5s ease-in-out infinite;
        }

        .badge-bottom-left {
          bottom: 28px;
          left: 40px;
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
          max-width: 1120px;
          display: grid;
          grid-template-columns: 0.96fr 1.04fr;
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
          padding: 44px 40px;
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
          margin: 28px 0;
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
          line-height: 1.2;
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
          padding: 36px 46px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          background: #ffffff;
        }

        /* Back to Home Button (Left Arrow + Home Icon) */
        .fn-nav-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }

        .fn-back-home {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 15px;
          border-radius: 14px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          color: #334155;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.03);
        }

        .fn-back-home:hover {
          background: #eff6ff;
          border-color: #93c5fd;
          color: #2563eb;
          transform: translateX(-4px);
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.12);
        }

        .fn-back-home .icon-left-arrow {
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
        .cascade-1 { opacity: 0; animation: cascadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.12s forwards; }
        .cascade-2 { opacity: 0; animation: cascadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards; }
        .cascade-3 { opacity: 0; animation: cascadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.28s forwards; }
        .cascade-4 { opacity: 0; animation: cascadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.36s forwards; }
        .cascade-5 { opacity: 0; animation: cascadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.44s forwards; }
        .cascade-6 { opacity: 0; animation: cascadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.52s forwards; }

        @keyframes cascadeIn {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .fn-header-block {
          margin-bottom: 22px;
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
          margin-bottom: 8px;
        }

        .fn-header-block h2 {
          font-size: 28px;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 4px;
          letter-spacing: -0.5px;
        }

        .fn-header-block p {
          font-size: 13.5px;
          color: #64748b;
        }

        .fn-two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .fn-input-block {
          margin-bottom: 16px;
        }

        .fn-input-block label {
          display: block;
          font-size: 12.5px;
          font-weight: 700;
          color: #334155;
          margin-bottom: 6px;
        }

        .fn-field-container {
          position: relative;
          display: flex;
          align-items: center;
        }

        .fn-input-svg {
          position: absolute;
          left: 14px;
          color: #94a3b8;
          display: flex;
          align-items: center;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          pointer-events: none;
        }

        .fn-control {
          width: 100%;
          height: 50px;
          padding: 0 42px 0 42px;
          border-radius: 13px;
          border: 1.5px solid #e2e8f0;
          background: #f8fafc;
          color: #0f172a;
          font-size: 14px;
          font-family: inherit;
          outline: none;
          transition: all 0.25s ease;
        }

        .fn-control::placeholder {
          color: #94a3b8;
        }

        .fn-control:hover {
          border-color: #cbd5e1;
          background: #ffffff;
        }

        .fn-control:focus {
          border-color: #2563eb;
          background: #ffffff;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
        }

        .fn-control.is-valid {
          border-color: #10b981;
        }

        .fn-control.is-invalid {
          border-color: #ef4444;
        }

        .fn-field-container:focus-within .fn-input-svg {
          color: #2563eb;
          transform: scale(1.16) rotate(-4deg);
        }

        /* Animated Bottom Progress Line on Focus */
        .fn-focus-bar {
          position: absolute;
          bottom: 0;
          left: 50%;
          width: 0%;
          height: 2.5px;
          background: linear-gradient(90deg, #2563eb, #0ea5e9);
          border-radius: 0 0 13px 13px;
          transition: all 0.35s cubic-bezier(0.22, 1, 0.36, 1);
          transform: translateX(-50%);
        }

        .fn-field-container:focus-within .fn-focus-bar {
          width: 92%;
        }

        .fn-eye-toggle {
          position: absolute;
          right: 11px;
          background: transparent;
          border: none;
          color: #64748b;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 6px;
          border-radius: 9px;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .fn-eye-toggle:hover {
          color: #2563eb;
          background: #eff6ff;
          transform: scale(1.1);
        }

        .fn-hint-text {
          display: block;
          margin-top: 5px;
          font-size: 11.5px;
          color: #64748b;
          font-weight: 500;
        }

        .fn-match-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          margin-top: 6px;
          font-size: 11.5px;
          font-weight: 700;
        }

        .fn-match-pill.ok {
          color: #059669;
        }

        .fn-match-pill.err {
          color: #dc2626;
        }

        /* Animated Liquid Shimmer Submit Button */
        .fn-submit-action {
          position: relative;
          width: 100%;
          height: 53px;
          margin-top: 6px;
          border: none;
          border-radius: 15px;
          background: linear-gradient(135deg, #2563eb 0%, #3b82f6 50%, #0ea5e9 100%);
          background-size: 200% auto;
          color: #ffffff;
          font-size: 15px;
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

        .fn-submit-action:hover {
          background-position: right center;
          transform: translateY(-3px);
          box-shadow: 0 16px 32px rgba(37, 99, 235, 0.4);
        }

        .fn-submit-action:active {
          transform: translateY(0px) scale(0.99);
        }

        .fn-submit-action .submit-arrow {
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .fn-submit-action:hover .submit-arrow {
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

        .fn-register-row {
          text-align: center;
          margin-top: 20px;
          font-size: 13.5px;
          color: #64748b;
        }

        .fn-register-row a {
          color: #2563eb;
          font-weight: 700;
          text-decoration: none;
          margin-left: 5px;
          display: inline-flex;
          align-items: center;
          gap: 3px;
          transition: transform 0.2s ease;
        }

        .fn-register-row a:hover {
          text-decoration: underline;
          transform: translateX(2px);
        }

        .fn-security-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-top: 14px;
          font-size: 11.5px;
          color: #94a3b8;
        }

        /* Responsive */
        @media (max-width: 940px) {
          .fn-float-badge {
            display: none;
          }

          .fn-card-shell {
            grid-template-columns: 1fr;
            max-width: 520px;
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
            padding: 32px 28px;
          }
        }

        @media (max-width: 520px) {
          .fn-wrapper {
            padding: 14px;
          }

          .fn-right-form {
            padding: 24px 18px;
          }

          .fn-two-col {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .fn-header-block h2 {
            font-size: 24px;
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
          100% Verified Professionals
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
          Quick OTP Verification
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
                  Repairs Made Easier
                </div>

                <h1>Your home. Your comfort. Our priority.</h1>
                <p>
                  Connect with trusted repair professionals around you. Create
                  your free account and get your home problems fixed without the
                  hassle.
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
                        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                        <polyline points="9 22 9 12 15 12 15 22" />
                      </svg>
                    </div>
                    <div>
                      <h4>Home Repair</h4>
                      <span>Doorstep support</span>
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
                      <h4>Trusted Pros</h4>
                      <span>Right in your area</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="fn-left-footer">
              © 2026 FixNear. Made for your everyday needs.
            </div>
          </div>

          {/* RIGHT LIGHT FORM */}
          <div className="fn-right-form">
            {/* TOP BAR WITH LEFT ARROW + HOME ICON */}
            <div className="fn-nav-header cascade-1">
              <Link to="/" className="fn-back-home">
                <svg
                  className="icon-left-arrow"
                  width="16"
                  height="16"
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
                <svg
                  className="icon-home"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                Back to Home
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
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <line x1="19" x2="19" y1="8" y2="14" />
                  <line x1="22" x2="16" y1="11" y2="11" />
                </svg>
                Get Started
              </div>
              <h2>Create your account.</h2>
              <p>Enter your details and join the FixNear community.</p>
            </div>

            <form onSubmit={handleSubmit}>
              {/* NAME & PHONE ROW */}
              <div className="fn-two-col cascade-2">
                <div className="fn-input-block">
                  <label htmlFor="reg-name">Full Name</label>
                  <div className="fn-field-container">
                    <span className="fn-input-svg">
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    </span>
                    <input
                      id="reg-name"
                      className="fn-control"
                      type="text"
                      name="name"
                      placeholder="Your full name"
                      value={formData.name}
                      onChange={handleChange}
                      autoComplete="name"
                      required
                    />
                    <span className="fn-focus-bar"></span>
                  </div>
                </div>

                <div className="fn-input-block">
                  <label htmlFor="reg-phone">Phone Number</label>
                  <div className="fn-field-container">
                    <span className="fn-input-svg">
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </span>
                    <input
                      id="reg-phone"
                      className="fn-control"
                      type="tel"
                      name="phone"
                      placeholder="10-digit number"
                      value={formData.phone}
                      onChange={handleChange}
                      maxLength={10}
                      inputMode="numeric"
                      autoComplete="tel"
                      required
                    />
                    <span className="fn-focus-bar"></span>
                  </div>
                </div>
              </div>

              {/* EMAIL INPUT */}
              <div className="fn-input-block cascade-3">
                <label htmlFor="reg-email">Email Address</label>
                <div className="fn-field-container">
                  <span className="fn-input-svg">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </span>
                  <input
                    id="reg-email"
                    className="fn-control"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                  <span className="fn-focus-bar"></span>
                </div>
              </div>

              {/* PASSWORD INPUT */}
              <div className="fn-input-block cascade-4">
                <label htmlFor="reg-password">Password</label>
                <div className="fn-field-container">
                  <span className="fn-input-svg">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="reg-password"
                    className="fn-control"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create a strong password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="fn-eye-toggle"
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
                        strokeWidth="2.1"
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
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                  <span className="fn-focus-bar"></span>
                </div>
                <span className="fn-hint-text">Use at least 8 characters.</span>
              </div>

              {/* CONFIRM PASSWORD INPUT */}
              <div className="fn-input-block cascade-5">
                <label htmlFor="reg-confirm-password">Confirm Password</label>
                <div className="fn-field-container">
                  <span className="fn-input-svg">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  </span>
                  <input
                    id="reg-confirm-password"
                    className={`fn-control ${
                      formData.confirmPassword
                        ? passwordsMatch
                          ? "is-valid"
                          : "is-invalid"
                        : ""
                    }`}
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Enter your password again"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="fn-eye-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    title={
                      showConfirmPassword ? "Hide Password" : "Show Password"
                    }
                  >
                    {showConfirmPassword ? (
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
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
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                  <span className="fn-focus-bar"></span>
                </div>

                {formData.confirmPassword && (
                  <span
                    className={`fn-match-pill ${passwordsMatch ? "ok" : "err"}`}
                  >
                    {passwordsMatch
                      ? "✓ Passwords match"
                      : "✕ Passwords do not match"}
                  </span>
                )}
              </div>

              {/* SUBMIT BUTTON */}
              <div className="cascade-6">
                <button
                  type="submit"
                  className="fn-submit-action"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="fn-spin-ring"></span>
                      Creating your account...
                    </>
                  ) : (
                    <>
                      Create Account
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

            <div className="fn-register-row cascade-6">
              Already a member?
              <Link to="/login">
                Sign in to your account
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
                  <path d="M7 17 17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              </Link>
            </div>

            <div className="fn-security-note cascade-6">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              Your information is securely handled.
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
