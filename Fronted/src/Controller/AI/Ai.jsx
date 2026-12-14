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
      <div className="mt-4 overflow-hidden rounded-2xl border border-[#0D3B38]/14 bg-white shadow-[0_10px_26px_-8px_rgba(13,59,56,0.12)]">
        <div className="flex items-center justify-between border-b border-[#0D3B38]/10 bg-[#FAF9F6] px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-2xs">
              <Wrench size={12} />
            </div>

            <p className="text-xs font-extrabold text-[#141413]">
              Nearby Mechanics
            </p>
          </div>

          <span className="rounded-full border border-[#EAB308]/50 bg-[#0D3B38] px-2.5 py-0.5 text-[10px] font-extrabold text-[#FEF08A]">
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
                  className="group rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38]/35 hover:bg-white hover:shadow-[0_12px_24px_-8px_rgba(13,59,56,0.14)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h5 className="truncate text-sm font-extrabold text-[#141413]">
                        {mechanic.shopName || "Repair Shop"}
                      </h5>

                      <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                        {mechanic.user?.name || "Mechanic"}
                      </p>
                    </div>

                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#10B981]/30 bg-[#ECFDF5] text-[#059669]">
                      <ShieldCheck size={15} />
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#EAB308]/45 bg-[#FEFCE8] px-2.5 py-0.5 font-extrabold text-[#B45309]">
                      <Star
                        size={12}
                        className="text-[#EAB308]"
                        fill="currentColor"
                      />
                      {mechanic.rating || 0}
                    </span>

                    {data.distanceKm != null && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#0D3B38]/15 bg-white px-2.5 py-0.5 font-extrabold text-[#0D3B38]">
                        <MapPin size={12} className="text-[#D97706]" />
                        {Number(data.distanceKm).toFixed(2)} km
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/mechanic-detail/${mechanic._id}`)}
                    className="fx-ai-luxury-cta mt-3 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-extrabold shadow-[0_8px_18px_-6px_rgba(13,59,56,0.34)] active:scale-[0.98]"
                  >
                    <span>View Mechanic Details</span>
                    <ArrowRight
                      size={14}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#FAF9F6] text-[#D97706]">
              <MapPin size={20} />
            </div>

            <p className="mt-2 text-xs font-extrabold text-[#141413]">
              No nearby mechanics found
            </p>

            <p className="mt-1 text-[11px] leading-5 text-[#71717A]">
              We couldn't find an approved and available {chat.data.category}{" "}
              mechanic within 3 km.
            </p>

            <button
              type="button"
              onClick={() =>
                useSuggestion(`Find another ${chat.data.category} mechanic`)
              }
              disabled={isBusy}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#0D3B38]/20 bg-[#FAF9F6] px-4 py-1.5 text-xs font-extrabold text-[#0D3B38] transition hover:border-[#EAB308] hover:bg-[#0D3B38] hover:text-[#FEF08A] disabled:opacity-50"
            >
              <Sparkles size={12} className="text-[#D97706]" />
              Try again
            </button>
          </div>
        )}
      </div>
    );
  };

  // Render clean AI diagnosis & cards (without any duplicate assistant header)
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
            <span className="rounded-full border border-[#0D3B38]/20 bg-[#FAF9F6] px-3 py-1 text-[11px] font-extrabold text-[#0D3B38]">
              {ai.category}
            </span>

            {ai.problem?.severity && ai.problem.severity !== "unknown" && (
              <span className="rounded-full border border-[#EAB308]/55 bg-[#0D3B38] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#FEF08A]">
                {ai.problem.severity} Severity
              </span>
            )}
          </div>
        )}

        {ai.appliance?.name && (
          <div className="mb-3 flex items-center gap-3 rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-2xs">
              <Refrigerator size={17} />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#71717A]">
                Appliance
              </p>

              <p className="truncate text-xs font-extrabold text-[#141413]">
                {ai.appliance.name}
              </p>

              {(ai.appliance.brand || ai.appliance.model) && (
                <p className="mt-0.5 truncate text-[10px] font-medium text-[#71717A]">
                  {[ai.appliance.brand, ai.appliance.model]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>
          </div>
        )}

        {ai.problemTitle && (
          <h4 className="mb-2 text-sm font-extrabold text-[#141413]">
            {ai.problemTitle}
          </h4>
        )}

        {causes.length > 0 && (
          <div className="mt-3 rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3">
            <p className="mb-2 flex items-center gap-2 text-xs font-extrabold text-[#141413]">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#0D3B38] text-[#EAB308]">
                <Search size={12} />
              </span>
              Possible Causes
            </p>

            <div className="space-y-1.5">
              {causes.map((item, index) => (
                <p
                  key={index}
                  className="flex items-start gap-2 text-xs font-medium leading-5 text-[#3F3F46]"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D3B38]" />
                  <span>{item}</span>
                </p>
              ))}
            </div>
          </div>
        )}

        {advice.length > 0 && (
          <div className="mt-3 rounded-2xl border border-[#EAB308]/40 bg-[#FAF9F6] p-3">
            <p className="mb-2 flex items-center gap-2 text-xs font-extrabold text-[#0D3B38]">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#EAB308] text-[#141413] shadow-2xs">
                <Lightbulb size={12} />
              </span>
              Key Suggestions
            </p>

            <div className="space-y-1.5">
              {advice.map((item, index) => (
                <p
                  key={index}
                  className="flex items-start gap-2 text-xs font-medium leading-5 text-[#141413]"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                  <span>{item}</span>
                </p>
              ))}
            </div>
          </div>
        )}

        {ai.warning && (
          <div className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3">
            <AlertTriangle
              size={15}
              className="mt-0.5 shrink-0 text-[#D97706]"
            />
            <p className="text-xs font-semibold leading-5 text-[#92400E]">
              {ai.warning}
            </p>
          </div>
        )}

        {ai.clarification && (
          <div className="mt-3 rounded-2xl border border-[#0D3B38]/20 bg-[#FAF9F6] p-3">
            <p className="text-xs font-extrabold text-[#0D3B38]">
              More Information Needed
            </p>

            <p className="mt-1 text-xs font-medium leading-5 text-[#3F3F46]">
              {ai.clarification}
            </p>
          </div>
        )}

        {ai.needMechanic && ai.category && renderMechanics(chat)}

        {followUps.length > 0 && (
          <div className="mt-3">
            <p className="mb-2 text-[11px] font-extrabold text-[#71717A]">
              Help me understand better
            </p>

            <div className="space-y-2">
              {followUps.map((question, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => useSuggestion(question)}
                  disabled={isBusy}
                  className="group flex w-full items-center justify-between gap-2 rounded-xl border border-[#0D3B38]/14 bg-[#FAF9F6] px-3 py-2.5 text-left text-xs font-bold text-[#0D3B38] transition hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white disabled:opacity-50"
                >
                  <span>{question}</span>
                  <ArrowRight
                    size={13}
                    className="shrink-0 text-[#D97706] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#EAB308]"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="mt-3">
            <p className="mb-2 text-[11px] font-extrabold text-[#71717A]">
              You can also ask
            </p>

            <div className="flex flex-wrap gap-1.5">
              {suggestions.map((question, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => useSuggestion(question)}
                  disabled={isBusy}
                  className="rounded-full border border-[#0D3B38]/16 bg-white px-3 py-1.5 text-[11px] font-bold text-[#0D3B38] shadow-2xs transition hover:-translate-y-0.5 hover:border-[#EAB308] hover:bg-[#0D3B38] hover:text-[#FEF08A] disabled:opacity-50"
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
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes fxAiWindowIn {
          0%   { opacity: 0; transform: translateY(24px) scale(0.93); }
          68%  { opacity: 1; transform: translateY(-3px) scale(1.005); }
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
          50%      { transform: translateY(-7px); }
        }
        @keyframes fxAiPing {
          0%   { transform: scale(1); opacity: 0.75; }
          80%, 100% { transform: scale(2.35); opacity: 0; }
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
          0%   { box-shadow: 0 6px 16px rgba(13,59,56,0.28), 0 0 0 0 rgba(234,179,8,0.45); }
          70%  { box-shadow: 0 6px 16px rgba(13,59,56,0.28), 0 0 0 10px rgba(234,179,8,0); }
          100% { box-shadow: 0 6px 16px rgba(13,59,56,0.28), 0 0 0 0 rgba(234,179,8,0); }
        }
        @keyframes fxAiShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .fx-ai-window {
          animation: fxAiWindowIn 0.38s cubic-bezier(0.22, 1, 0.36, 1) both;
          transform-origin: bottom right;
        }
        .fx-ai-msg-r  { animation: fxAiMsgRight 0.32s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-ai-msg-l  { animation: fxAiMsgLeft 0.32s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-ai-float  { animation: fxAiFloat 3.6s ease-in-out infinite; }
        .fx-ai-ping   { animation: fxAiPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite; }
        .fx-ai-orbit  { animation: fxAiSpin 18s linear infinite; }
        .fx-ai-dot    { animation: fxAiDot 1.1s ease-in-out infinite; }
        .fx-ai-send   { animation: fxAiSendPulse 1.6s ease-out infinite; }

        .fx-ai-shimmer {
          background: linear-gradient(90deg, #0D3B38, #EAB308, #FACC15, #EAB308, #0D3B38);
          background-size: 200% 100%;
          animation: fxAiShimmer 4.2s linear infinite;
        }
        .fx-ai-header-bg {
          background:
            radial-gradient(circle at 88% 10%, rgba(234, 179, 8, 0.25), transparent 48%),
            linear-gradient(125deg, #072422 0%, #0D3B38 55%, #134E4A 100%);
        }
        .fx-ai-grid {
          background-image:
            linear-gradient(to right, rgba(234, 179, 8, 0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(234, 179, 8, 0.08) 1px, transparent 1px);
          background-size: 24px 24px;
        }
        .fx-ai-wallpaper {
          background-color: #FAF9F6;
          background-image: radial-gradient(rgba(13, 59, 56, 0.085) 1.1px, transparent 1.1px);
          background-size: 22px 22px;
        }

        /* Luxury Pill CTA (Forest Teal -> Metallic Gold Sweep + Shimmer) */
        .fx-ai-luxury-cta {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.55);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }
        .fx-ai-luxury-cta::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }
        .fx-ai-luxury-cta:hover::before {
          transform: translateX(0);
        }
        .fx-ai-luxury-cta:hover {
          color: #141413;
          box-shadow: 0 12px 24px -6px rgba(217, 119, 6, 0.45);
        }
        .fx-ai-luxury-cta::after {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.35),
            transparent
          );
          animation: fxAiShine 3.2s infinite;
          z-index: 1;
          pointer-events: none;
        }
        .fx-ai-luxury-cta > * {
          position: relative;
          z-index: 2;
        }

        .fx-ai-scroll::-webkit-scrollbar { width: 5px; }
        .fx-ai-scroll::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #0D3B38, #D97706);
          border-radius: 999px;
        }
      `}</style>

      {/* FLOATING AI LAUNCHER BUTTON */}
      <button
        type="button"
        onClick={() => setShowAI((prev) => !prev)}
        title={showAI ? "Close Diagnostic Chat" : "Open Diagnostic Chat"}
        aria-label={showAI ? "Close Diagnostic Chat" : "Open Diagnostic Chat"}
        style={{ fontFamily: "'Sora', sans-serif" }}
        className={`group fixed bottom-6 right-6 z-[100] flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EAB308]/55 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] text-[#EAB308] shadow-[0_14px_34px_rgba(13,59,56,0.38)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(13,59,56,0.48)] active:scale-95 ${
          !showAI ? "fx-ai-float" : ""
        }`}
      >
        <span className="transition-transform duration-300 group-hover:rotate-12">
          {showAI ? <X size={24} /> : <Sparkles size={25} />}
        </span>

        {!showAI && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4">
            <span className="fx-ai-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981]" />
            <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-white bg-[#10B981]" />
          </span>
        )}
      </button>

      {/* CHAT WINDOW */}
      {showAI && (
        <div
          style={{ fontFamily: "'Sora', sans-serif" }}
          className="fx-ai-window fixed bottom-24 right-3 top-[92px] z-[99] flex h-auto max-h-[calc(100dvh-120px)] min-h-0 w-[min(420px,calc(100vw-24px))] flex-col overflow-hidden rounded-[28px] border border-[#0D3B38]/16 bg-white shadow-[0_28px_80px_-12px_rgba(7,36,34,0.36)] sm:right-6"
        >
          {/* HEADER */}
          <div className="fx-ai-header-bg relative shrink-0 overflow-hidden text-white">
            <div className="fx-ai-grid pointer-events-none absolute inset-0" />
            <div className="fx-ai-orbit pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full border-2 border-dashed border-[#EAB308]/30" />

            <div className="relative flex items-center justify-between px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-white/10 text-[#EAB308] backdrop-blur-xs">
                  <Bot size={22} />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0D3B38] bg-[#10B981]" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-extrabold tracking-tight text-white">
                      Smart Diagnostics
                    </h2>

                    <span className="rounded-full border border-[#EAB308]/45 bg-[#EAB308]/16 px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#FEF08A]">
                      LIVE
                    </span>
                  </div>

                  <p className="mt-0.5 text-[11px] font-medium text-white/75">
                    Appliance Troubleshooting & Nearby Mechanics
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
                  className="rounded-full p-2 text-white/80 transition hover:bg-white/15 hover:text-[#EAB308] disabled:opacity-50"
                >
                  <Trash2 size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => setShowAI(false)}
                  title="Close"
                  aria-label="Close"
                  className="rounded-full p-2 text-white/80 transition hover:bg-white/15 hover:text-[#EAB308]"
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
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-[0_6px_16px_rgba(13,59,56,0.22)]">
                    <Sparkles size={17} />
                  </div>

                  <div className="max-w-[88%] rounded-2xl rounded-tl-[4px] border border-[#0D3B38]/12 bg-white p-3.5 shadow-[0_8px_22px_rgba(13,59,56,0.06)]">
                    <p className="text-sm font-extrabold text-[#141413]">
                      Welcome to FixNear
                    </p>

                    <p className="mt-1 text-xs font-medium leading-5 text-[#71717A]">
                      Describe what's wrong with your appliance and I'll help
                      pinpoint the cause and connect you with a nearby mechanic.
                    </p>
                  </div>
                </div>

                <div className="pl-11">
                  <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#71717A]">
                    Quick Prompts
                  </p>

                  <div className="grid grid-cols-1 gap-2">
                    {quickQuestions.map((question, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => useSuggestion(question)}
                        disabled={isBusy}
                        className="group flex items-center justify-between gap-2 rounded-2xl border border-[#0D3B38]/12 bg-white px-3.5 py-2.5 text-left text-xs font-bold text-[#141413] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white disabled:opacity-50"
                      >
                        <span className="flex items-center gap-2">
                          <MessageCircle
                            size={14}
                            className="shrink-0 text-[#0D3B38] transition-colors group-hover:text-[#EAB308]"
                          />
                          <span>{question}</span>
                        </span>

                        <ArrowRight
                          size={14}
                          className="shrink-0 text-[#D97706] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#FEF08A]"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="ml-11 flex items-center gap-2 rounded-2xl border border-[#EAB308]/40 bg-[#FAF9F6] px-3 py-2.5">
                  <ShieldCheck size={15} className="shrink-0 text-[#0D3B38]" />

                  <p className="text-[11px] font-bold leading-4 text-[#0D3B38]">
                    Fast issue breakdown & nearby mechanic matching.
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
                    <div className="mr-2 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-2xs">
                      <Bot size={15} />
                    </div>
                  )}

                  <div
                    className={`min-w-0 max-w-[88%] rounded-2xl p-3.5 ${
                      chat.role === "user"
                        ? "rounded-br-[4px] border border-[#EAB308]/35 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] text-white shadow-[0_10px_24px_-6px_rgba(13,59,56,0.3)]"
                        : "w-full rounded-bl-[4px] border border-[#0D3B38]/12 bg-white text-[#141413] shadow-[0_8px_22px_rgba(13,59,56,0.06)]"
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
                  <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#EAB308]/40 bg-[#0D3B38] text-[#EAB308]">
                    <span className="fx-ai-orbit absolute -inset-1 rounded-xl border border-dashed border-[#EAB308]/45" />
                    <Bot size={16} />
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl rounded-tl-[4px] border border-[#0D3B38]/12 bg-white px-4 py-3 shadow-[0_6px_18px_rgba(13,59,56,0.08)]">
                    <div className="flex items-center gap-1">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="fx-ai-dot h-2 w-2 rounded-full bg-[#0D3B38]"
                          style={{ animationDelay: `${i * 0.15}s` }}
                        />
                      ))}
                    </div>

                    <span className="text-xs font-extrabold text-[#0D3B38]">
                      Analyzing problem...
                    </span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          </div>

          {/* INPUT COMPOSER */}
          <div className="shrink-0 border-t border-[#0D3B38]/10 bg-white p-3">
            <form onSubmit={handleAnalyze}>
              <div className="flex items-end gap-2 rounded-2xl border border-[#0D3B38]/16 bg-[#FAF9F6] p-1.5 transition-all duration-200 focus-within:border-[#0D3B38] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#EAB308]/25">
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
                  className="max-h-24 min-h-10 flex-1 resize-none bg-transparent p-2 text-xs font-medium text-[#141413] outline-none placeholder:text-[#71717A] disabled:opacity-60 sm:text-sm"
                />

                <button
                  type="submit"
                  disabled={isBusy || !problem.trim()}
                  aria-label="Send problem"
                  className={`group flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EAB308]/55 bg-gradient-to-br from-[#0D3B38] to-[#134E4A] text-[#EAB308] transition-all duration-200 hover:-translate-y-0.5 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 ${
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
                <p className="text-[10px] font-medium text-[#71717A]">
                  Enter to send · Shift + Enter for new line
                </p>

                <p className="text-[10px] font-bold text-[#0D3B38]">
                  {problem.length}/1000
                </p>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
