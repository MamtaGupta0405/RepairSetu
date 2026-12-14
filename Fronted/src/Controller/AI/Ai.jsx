import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  Sparkles,
  Send,
  Bot,
  X,
  Trash2,
  Wrench,
  MapPin,
  Star,
  ArrowRight,
  Loader2,
  AlertTriangle,
  Lightbulb,
  Search,
  ShieldCheck,
  Refrigerator,
  MessageCircle,
} from "lucide-react";

import { analyzeProblemThunk } from "../../Store/Ai/AiApi";

export const Ai = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { aiLoading } = useSelector((state) => state.AiReducer);

  const [problem, setProblem] = useState("");
  const [showAI, setShowAI] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [isLocating, setIsLocating] = useState(false);

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  const isBusy = aiLoading || isLocating;
  const canSend = !isBusy && problem.trim().length > 0;

  const quickQuestions = [
    "My fridge is not cooling",
    "Washing machine is making noise",
    "My AC is not working",
    "Find a mechanic near me",
  ];

  // Auto scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [chatHistory, isBusy]);

  // Focus input & Escape key handler when AI opens
  useEffect(() => {
    if (!showAI) return;

    const timer = setTimeout(() => inputRef.current?.focus(), 200);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowAI(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showAI]);

  const safeArray = (value) => (Array.isArray(value) ? value : []);

  // Add AI message
  const addAIMessage = (text, data = null) => {
    setChatHistory((prev) => [
      ...prev,
      {
        role: "ai",
        text,
        data,
        mechanics: [],
        mechanicCount: 0,
      },
    ]);
  };

  // Check greeting
  const isGreeting = (message) =>
    /^(hi+|hello+|hey+|good morning|good afternoon|good evening|how are you|thanks|thank you)[!.?\s]*$/i.test(
      message.trim(),
    );

  // Clear conversation
  const clearChat = () => {
    if (isBusy) return;

    setChatHistory([]);
    setProblem("");
  };

  // Suggestion click = Direct message send
  const useSuggestion = (question) => {
    if (!question || isBusy) return;

    setProblem("");
    processMessage(question);
  };

  // Input form submit
  const handleAnalyze = (e) => {
    e?.preventDefault();

    const message = problem.trim();

    if (!message || isBusy) return;

    processMessage(message);
  };

  // Main message processing
  const processMessage = async (message) => {
    if (!message.trim() || isBusy) return;

    // Previous conversation history
    const history = chatHistory.slice(-10).map((chat) => ({
      role: chat.role,
      text: chat.text,
      category: chat.data?.category || null,
      data: chat.data || null,
    }));

    // Add user message
    setChatHistory((prev) => [
      ...prev,
      {
        role: "user",
        text: message,
      },
    ]);

    setProblem("");

    // Greeting response
    if (isGreeting(message)) {
      addAIMessage(
        "Hi! Welcome to FixNear. How can I help you with your appliance today?",
      );
      return;
    }

    // Check browser geolocation
    if (!navigator.geolocation) {
      addAIMessage(
        "Your browser does not support location access. Please use a browser that supports location services.",
      );
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const result = await dispatch(
            analyzeProblemThunk({
              problem: message,
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              history,
            }),
          );

          if (analyzeProblemThunk.fulfilled.match(result)) {
            const response = result.payload?.ai;

            if (!response) {
              addAIMessage(
                "I couldn't understand the response. Please try again.",
              );
              return;
            }

            setChatHistory((prev) => [
              ...prev,
              {
                role: "ai",
                text: response.summary || "Your request has been processed.",
                data: response,
                mechanics: safeArray(result.payload?.mechanics),
                mechanicCount: result.payload?.mechanicCount || 0,
                message: result.payload?.message || "",
              },
            ]);
          } else {
            addAIMessage(
              result.payload ||
                "Unable to analyse your problem. Please try again.",
            );
          }
        } catch (error) {
          console.error("AI Frontend Error:", error);

          addAIMessage("Something went wrong. Please try again.");
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        setIsLocating(false);

        const errorMessage =
          error.code === 1
            ? "Please allow location access so I can find suitable mechanics near you."
            : "Unable to get your location. Please check your location settings and try again.";

        addAIMessage(errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      },
    );
  };

  // Render mechanic cards
  const renderMechanics = (chat) => {
    const mechanics = safeArray(chat.mechanics);

    return (
      <div className="mt-4 overflow-hidden rounded-2xl border border-[#DBEAFE] bg-white shadow-[0_8px_22px_rgba(37,99,235,0.08)]">
        <div className="flex items-center justify-between border-b border-[#DBEAFE] bg-gradient-to-r from-[#EAF2FF] to-[#F3F8FF] px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-2xs">
              <Wrench size={12} />
            </div>

            <p className="fx-ai-display text-xs font-extrabold text-[#0B1B3A]">
              Nearby Mechanics
            </p>
          </div>

          <span className="rounded-full border border-[#BFDBFE] bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-[#1D4ED8] shadow-2xs">
            {mechanics.length} Found
          </span>
        </div>

        {mechanics.length > 0 ? (
          <div className="fx-ai-scroll max-h-64 space-y-2.5 overflow-y-auto p-3">
            {mechanics.map((data) => {
              const mechanic = data.mechanic;

              if (!mechanic?._id) return null;

              return (
                <div
                  key={mechanic._id}
                  className="group rounded-xl border border-[#E4ECFA] bg-[#FAFBFD] p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#93C5FD] hover:bg-white hover:shadow-[0_8px_20px_rgba(37,99,235,0.12)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h5 className="fx-ai-display truncate text-sm font-extrabold text-[#0B1B3A]">
                        {mechanic.shopName || "Repair Shop"}
                      </h5>

                      <p className="mt-0.5 text-xs font-medium text-[#506386]">
                        {mechanic.user?.name || "Mechanic"}
                      </p>
                    </div>

                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                      <ShieldCheck size={16} />
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 font-bold text-amber-700">
                      <Star
                        size={12}
                        className="text-amber-500"
                        fill="currentColor"
                      />
                      {mechanic.rating || 0}
                    </span>

                    {data.distanceKm != null && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#EAF2FF] px-2 py-0.5 font-bold text-[#1D4ED8]">
                        <MapPin size={12} />
                        {Number(data.distanceKm).toFixed(2)} km
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/mechanic-detail/${mechanic._id}`)}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(37,99,235,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(37,99,235,0.34)] active:scale-[0.98]"
                  >
                    View Mechanic Details
                    <ArrowRight
                      size={14}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
              <MapPin size={20} />
            </div>

            <p className="mt-2 text-xs font-extrabold text-[#0B1B3A]">
              No nearby mechanics found
            </p>

            <p className="mt-1 text-[11px] leading-5 text-[#506386]">
              We couldn't find an approved and available {chat.data.category}{" "}
              mechanic within 3 km.
            </p>

            <button
              type="button"
              onClick={() =>
                useSuggestion(`Find another ${chat.data.category} mechanic`)
              }
              disabled={isBusy}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#EAF2FF] px-3.5 py-1.5 text-xs font-bold text-[#1D4ED8] transition hover:bg-[#DBEAFE] disabled:opacity-50"
            >
              <Sparkles size={12} />
              Try again
            </button>
          </div>
        )}
      </div>
    );
  };

  // Render AI response
  const renderAIResult = (chat) => {
    const ai = chat.data;

    if (!ai) return null;

    const causes = safeArray(ai.possibleCauses);
    const advice = safeArray(ai.advice);
    const suggestions = safeArray(ai.suggestedQuestions);
    const followUps = safeArray(ai.followUpQuestions);

    return (
      <div className="mt-3">
        {ai.category && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#BFDBFE] bg-[#EAF2FF] px-3 py-1 text-[11px] font-extrabold text-[#1D4ED8]">
              {ai.category}
            </span>

            {ai.problem?.severity && ai.problem.severity !== "unknown" && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                {ai.problem.severity} Severity
              </span>
            )}
          </div>
        )}

        {ai.appliance?.name && (
          <div className="mb-3 flex items-center gap-3 rounded-xl border border-[#DBEAFE] bg-gradient-to-r from-[#EAF2FF] to-[#F6FAFF] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#2563EB] shadow-2xs">
              <Refrigerator size={18} />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7C99]">
                Appliance
              </p>

              <p className="truncate text-xs font-extrabold text-[#0B1B3A]">
                {ai.appliance.name}
              </p>

              {(ai.appliance.brand || ai.appliance.model) && (
                <p className="mt-0.5 truncate text-[10px] font-medium text-[#506386]">
                  {[ai.appliance.brand, ai.appliance.model]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>
          </div>
        )}

        {ai.problemTitle && (
          <h4 className="fx-ai-display mb-2 text-sm font-extrabold text-[#0B1B3A]">
            {ai.problemTitle}
          </h4>
        )}

        {causes.length > 0 && (
          <div className="mt-3 rounded-xl border border-[#E4ECFA] bg-[#F8FAFF] p-3">
            <p className="mb-2 flex items-center gap-2 text-xs font-extrabold text-[#0B1B3A]">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#DBEAFE] text-[#2563EB]">
                <Search size={12} />
              </span>
              Possible Causes
            </p>

            <div className="space-y-1.5">
              {causes.map((item, index) => (
                <p
                  key={index}
                  className="flex items-start gap-2 text-xs font-medium leading-5 text-[#506386]"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                  <span>{item}</span>
                </p>
              ))}
            </div>
          </div>
        )}

        {advice.length > 0 && (
          <div className="mt-3 rounded-xl border border-[#DBEAFE] bg-[#EAF2FF]/60 p-3">
            <p className="mb-2 flex items-center gap-2 text-xs font-extrabold text-[#1D4ED8]">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white text-[#2563EB] shadow-2xs">
                <Lightbulb size={12} />
              </span>
              AI Suggestions
            </p>

            <div className="space-y-1.5">
              {advice.map((item, index) => (
                <p
                  key={index}
                  className="flex items-start gap-2 text-xs font-medium leading-5 text-[#0B1B3A]"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0EA5E9]" />
                  <span>{item}</span>
                </p>
              ))}
            </div>
          </div>
        )}

        {ai.warning && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/90 p-3">
            <AlertTriangle
              size={15}
              className="mt-0.5 shrink-0 text-amber-600"
            />
            <p className="text-xs font-medium leading-5 text-amber-800">
              {ai.warning}
            </p>
          </div>
        )}

        {ai.clarification && (
          <div className="mt-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3">
            <p className="text-xs font-extrabold text-[#1D4ED8]">
              More Information Needed
            </p>

            <p className="mt-1 text-xs font-medium leading-5 text-[#1E40AF]">
              {ai.clarification}
            </p>
          </div>
        )}

        {ai.needMechanic && ai.category && renderMechanics(chat)}

        {followUps.length > 0 && (
          <div className="mt-3">
            <p className="mb-2 text-[11px] font-bold text-[#6B7C99]">
              Help me understand better
            </p>

            <div className="space-y-2">
              {followUps.map((question, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => useSuggestion(question)}
                  disabled={isBusy}
                  className="group flex w-full items-center justify-between gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2.5 text-left text-xs font-semibold text-[#1D4ED8] transition hover:border-[#2563EB] hover:bg-[#DBEAFE] disabled:opacity-50"
                >
                  <span>{question}</span>
                  <ArrowRight
                    size={13}
                    className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="mt-3">
            <p className="mb-2 text-[11px] font-bold text-[#6B7C99]">
              You can also ask
            </p>

            <div className="flex flex-wrap gap-1.5">
              {suggestions.map((question, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => useSuggestion(question)}
                  disabled={isBusy}
                  className="rounded-full border border-[#BFDBFE] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#1D4ED8] shadow-2xs transition hover:-translate-y-0.5 hover:border-[#2563EB] hover:bg-[#EAF2FF] disabled:opacity-50"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

        .fx-ai-display { font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; }

        @keyframes fxAiWindowIn {
          0%   { opacity: 0; transform: translateY(22px) scale(0.94); }
          70%  { opacity: 1; transform: translateY(-3px) scale(1.005); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fxAiMsgRight {
          0%   { opacity: 0; transform: translateX(18px) scale(0.95); }
          100% { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes fxAiMsgLeft {
          0%   { opacity: 0; transform: translateX(-18px) scale(0.95); }
          100% { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes fxAiFloat {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-6px); }
        }
        @keyframes fxAiPing {
          0%   { transform: scale(1); opacity: 0.75; }
          80%, 100% { transform: scale(2.3); opacity: 0; }
        }
        @keyframes fxAiSpin {
          to { transform: rotate(360deg); }
        }
        @keyframes fxAiDot {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.45; }
          40%           { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes fxAiShimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes fxAiSendPulse {
          0%   { box-shadow: 0 6px 16px rgba(37,99,235,0.28), 0 0 0 0 rgba(37,99,235,0.40); }
          70%  { box-shadow: 0 6px 16px rgba(37,99,235,0.28), 0 0 0 9px rgba(37,99,235,0); }
          100% { box-shadow: 0 6px 16px rgba(37,99,235,0.28), 0 0 0 0 rgba(37,99,235,0); }
        }

        .fx-ai-window {
          animation: fxAiWindowIn 0.36s cubic-bezier(0.22, 1, 0.36, 1) both;
          transform-origin: bottom right;
        }
        .fx-ai-msg-r  { animation: fxAiMsgRight 0.32s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-ai-msg-l  { animation: fxAiMsgLeft 0.32s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-ai-float  { animation: fxAiFloat 3.6s ease-in-out infinite; }
        .fx-ai-ping   { animation: fxAiPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite; }
        .fx-ai-orbit  { animation: fxAiSpin 14s linear infinite; }
        .fx-ai-dot    { animation: fxAiDot 1.1s ease-in-out infinite; }
        .fx-ai-send   { animation: fxAiSendPulse 1.6s ease-out infinite; }

        .fx-ai-shimmer {
          background: linear-gradient(90deg, #1D4ED8, #38BDF8, #E0F2FE, #38BDF8, #1D4ED8);
          background-size: 200% 100%;
          animation: fxAiShimmer 4s linear infinite;
        }
        .fx-ai-header-bg {
          background:
            radial-gradient(circle at 88% 10%, rgba(125, 211, 252, 0.45), transparent 48%),
            linear-gradient(125deg, #1D4ED8 0%, #2563EB 55%, #0EA5E9 100%);
        }
        .fx-ai-dots {
          background-image: radial-gradient(rgba(255, 255, 255, 0.16) 1.2px, transparent 1.2px);
          background-size: 16px 16px;
        }
        .fx-ai-wallpaper {
          background-color: #F2F7FF;
          background-image: radial-gradient(rgba(37, 99, 235, 0.085) 1.1px, transparent 1.1px);
          background-size: 20px 20px;
        }

        .fx-ai-scroll::-webkit-scrollbar { width: 5px; }
        .fx-ai-scroll::-webkit-scrollbar-thumb { background: rgba(37, 99, 235, 0.25); border-radius: 999px; }
        .fx-ai-scroll::-webkit-scrollbar-thumb:hover { background: rgba(37, 99, 235, 0.45); }
      `}</style>

      {/* FLOATING AI LAUNCHER BUTTON */}
      <button
        type="button"
        onClick={() => setShowAI((prev) => !prev)}
        title={showAI ? "Close AI Assistant" : "Open FixNear AI Assistant"}
        aria-label={showAI ? "Close AI Assistant" : "Open FixNear AI Assistant"}
        style={{ fontFamily: "'DM Sans', sans-serif" }}
        className={`group fixed bottom-6 right-6 z-[100] flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9] text-white shadow-[0_14px_34px_rgba(37,99,235,0.40)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(37,99,235,0.50)] active:scale-95 ${
          !showAI ? "fx-ai-float" : ""
        }`}
      >
        <span className="transition-transform duration-300 group-hover:rotate-12">
          {showAI ? <X size={24} /> : <Sparkles size={25} />}
        </span>

        {!showAI && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4">
            <span className="fx-ai-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
            <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-white bg-emerald-500" />
          </span>
        )}
      </button>

      {/* CHAT WINDOW */}
      {showAI && (
        <div
          style={{ fontFamily: "'DM Sans', sans-serif" }}
          className="fx-ai-window fixed bottom-24 right-3 top-[92px] z-[99] flex h-auto max-h-[calc(100dvh-120px)] min-h-0 w-[min(420px,calc(100vw-24px))] flex-col overflow-hidden rounded-[26px] border border-[#DBEAFE] bg-white shadow-[0_26px_80px_-12px_rgba(29,78,216,0.32)] sm:right-6"
        >
          {/* HEADER */}
          <div className="fx-ai-header-bg relative shrink-0 overflow-hidden text-white">
            <div className="fx-ai-dots pointer-events-none absolute inset-0" />

            <div className="relative flex items-center justify-between px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur-sm">
                  <Bot size={22} />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#1D4ED8] bg-emerald-400" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="fx-ai-display text-base font-extrabold tracking-tight">
                      FixNear AI
                    </h2>

                    <span className="rounded-full bg-emerald-400/25 px-2 py-0.5 text-[9px] font-extrabold tracking-wider text-emerald-100">
                      ONLINE
                    </span>
                  </div>

                  <p className="mt-0.5 text-[11px] font-medium text-white/80">
                    Your Smart Repair Assistant
                  </p>
                </div>
              </div>

              <div className="relative flex items-center gap-1">
                <button
                  type="button"
                  onClick={clearChat}
                  disabled={isBusy}
                  title="Clear conversation"
                  aria-label="Clear conversation"
                  className="rounded-xl p-2 text-white/85 transition hover:bg-white/15 hover:text-white disabled:opacity-50"
                >
                  <Trash2 size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => setShowAI(false)}
                  title="Close assistant"
                  aria-label="Close assistant"
                  className="rounded-xl p-2 text-white/85 transition hover:bg-white/15 hover:text-white"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            <div className="fx-ai-shimmer h-[3px]" />
          </div>

          {/* CHAT BODY */}
          <div className="fx-ai-wallpaper fx-ai-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
            {chatHistory.length === 0 && (
              <div className="space-y-4">
                <div className="fx-ai-msg-l flex items-start gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_6px_16px_rgba(37,99,235,0.25)]">
                    <Sparkles size={17} />
                  </div>

                  <div className="max-w-[88%] rounded-2xl rounded-tl-[4px] border border-[#DBEAFE] bg-white p-3.5 shadow-[0_8px_22px_rgba(37,99,235,0.08)]">
                    <p className="fx-ai-display text-sm font-extrabold text-[#0B1B3A]">
                      Hello! Welcome to FixNear.
                    </p>

                    <p className="mt-1 text-xs font-medium leading-5 text-[#506386]">
                      Tell me what's wrong with your appliance. I'll help you
                      diagnose the issue and find a verified mechanic nearby.
                    </p>
                  </div>
                </div>

                <div className="pl-11">
                  <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#6B7C99]">
                    Start with a quick prompt
                  </p>

                  <div className="grid grid-cols-1 gap-2">
                    {quickQuestions.map((question, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => useSuggestion(question)}
                        disabled={isBusy}
                        className="group flex items-center justify-between gap-2 rounded-xl border border-[#DBEAFE] bg-white px-3.5 py-2.5 text-left text-xs font-semibold text-[#0B1B3A] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2563EB] hover:bg-[#EAF2FF] hover:text-[#1D4ED8] disabled:opacity-50"
                      >
                        <span className="flex items-center gap-2">
                          <MessageCircle
                            size={14}
                            className="shrink-0 text-[#2563EB]"
                          />
                          <span>{question}</span>
                        </span>

                        <ArrowRight
                          size={14}
                          className="shrink-0 text-[#2563EB] transition-transform duration-200 group-hover:translate-x-0.5"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="ml-11 flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/90 px-3 py-2.5">
                  <ShieldCheck
                    size={15}
                    className="shrink-0 text-emerald-600"
                  />

                  <p className="text-[11px] font-semibold leading-4 text-emerald-800">
                    Instant AI troubleshooting & nearby mechanic matching.
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {chatHistory.map((chat, index) => (
                <div
                  key={index}
                  className={`${
                    chat.role === "user" ? "fx-ai-msg-r" : "fx-ai-msg-l"
                  } flex ${
                    chat.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {chat.role === "ai" && (
                    <div className="mr-2 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white shadow-2xs">
                      <Bot size={15} />
                    </div>
                  )}

                  <div
                    className={`min-w-0 max-w-[88%] rounded-2xl p-3.5 ${
                      chat.role === "user"
                        ? "rounded-br-[4px] bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_8px_22px_rgba(37,99,235,0.25)]"
                        : "w-full rounded-bl-[4px] border border-[#DBEAFE] bg-white text-[#0B1B3A] shadow-[0_8px_22px_rgba(37,99,235,0.08)]"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words text-xs font-medium leading-5">
                      {chat.text}
                    </p>

                    {chat.role === "ai" && chat.data && renderAIResult(chat)}
                  </div>
                </div>
              ))}

              {/* SMART LOADER */}
              {isBusy && (
                <div className="fx-ai-msg-l flex items-start gap-2">
                  <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#DBEAFE] text-[#2563EB]">
                    <span className="fx-ai-orbit absolute -inset-1 rounded-xl border border-dashed border-[#93C5FD]" />
                    <Bot size={16} />
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl rounded-tl-[4px] border border-[#DBEAFE] bg-white px-4 py-3 shadow-[0_6px_18px_rgba(37,99,235,0.10)]">
                    <div className="flex items-center gap-1">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="fx-ai-dot h-2 w-2 rounded-full bg-[#2563EB]"
                          style={{ animationDelay: `${i * 0.15}s` }}
                        />
                      ))}
                    </div>

                    <span className="text-xs font-bold text-[#1D4ED8]">
                      {isLocating
                        ? "Detecting your location..."
                        : "FixNear AI is analyzing..."}
                    </span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          </div>

          {/* INPUT COMPOSER */}
          <div className="shrink-0 border-t border-[#DBEAFE] bg-white p-3">
            <form onSubmit={handleAnalyze}>
              <div className="flex items-end gap-2 rounded-2xl border-2 border-transparent bg-[#EEF4FF] p-1.5 transition-all duration-200 focus-within:border-[#2563EB] focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(37,99,235,0.12)]">
                <textarea
                  ref={inputRef}
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleAnalyze(e);
                    }
                  }}
                  placeholder="Describe your appliance problem..."
                  rows={2}
                  maxLength={1000}
                  disabled={isBusy}
                  className="max-h-24 min-h-10 flex-1 resize-none bg-transparent p-2 text-xs font-medium text-[#0B1B3A] outline-none placeholder:text-[#9BA9C2] disabled:opacity-60 sm:text-sm"
                />

                <button
                  type="submit"
                  disabled={isBusy || !problem.trim()}
                  aria-label="Send problem"
                  className={`group flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white transition-all duration-200 hover:-translate-y-0.5 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 ${
                    canSend ? "fx-ai-send" : ""
                  }`}
                >
                  {isBusy ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Send
                      size={17}
                      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  )}
                </button>
              </div>

              <div className="mt-2 flex items-center justify-between px-1">
                <p className="text-[10px] font-medium text-[#8A98B3]">
                  Enter to send · Shift + Enter for new line
                </p>

                <p className="text-[10px] font-semibold text-[#8A98B3]">
                  {problem.length}/1000
                </p>
              </div>
            </form>
          </div>

          {/* FOOTER */}
          <div className="shrink-0 border-t border-[#E4ECFA] bg-[#F8FAFF] px-4 py-2 text-center">
            <p className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-[#6B7C99]">
              <Sparkles size={11} className="text-[#2563EB]" />
              Powered by FixNear AI
            </p>
          </div>
        </div>
      )}
    </>
  );
};
