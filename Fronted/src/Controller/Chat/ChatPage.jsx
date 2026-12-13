import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  sendMessageThunk,
  getMessagesThunk,
  markMessagesAsReadThunk,
  deleteMessageForMeThunk,
  deleteMessageForEveryoneThunk,
} from "../../Store/Chat/ChatApi";

import {
  addNewMessage,
  applyMessageDeleted,
  applyMessagesSeen,
} from "../../Store/Chat/ChatSlice";

import socket from "../../Socket/socket";

import {
  ArrowLeft,
  Send,
  Paperclip,
  Loader2,
  X,
  MessageCircle,
  ShieldCheck,
  ImagePlus,
  Wrench,
  Sparkles,
  Reply,
  Trash2,
  CornerUpLeft,
  AlertTriangle,
  Image as ImageIcon,
  Check,
  CheckCheck,
  ZoomIn,
  ExternalLink,
} from "lucide-react";

import toast from "react-hot-toast";

export const ChatPage = () => {
  const { chatId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { messages, chat, loading, actionLoading } = useSelector(
    (state) => state.chatReducer,
  );

  const currentUserId = useSelector((state) => {
    const possibleUser =
      state.userReducer?.user ||
      state.authReducer?.user ||
      state.auth?.user ||
      state.user?.user;

    if (possibleUser?._id || possibleUser?.id) {
      return possibleUser._id || possibleUser.id;
    }

    // Refresh ke time Redux hydrate hone se pehle localStorage se ID lo
    try {
      for (const key of ["user", "userInfo", "authUser", "currentUser"]) {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        const u = parsed?.user || parsed;
        if (u?._id || u?.id) return u._id || u?.id;
      }
    } catch {
      // ignore parse errors
    }

    return null;
  });

  // Latest user id ko ref mein rakha hai taaki socket effect dobara na chale
  const currentUserIdRef = useRef(currentUserId);

  useEffect(() => {
    currentUserIdRef.current = currentUserId;
  }, [currentUserId]);

  const [message, setMessage] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [replyingTo, setReplyingTo] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);

  // CUSTOM DELETE POPUP & LIGHTBOX
  const [deleteDialog, setDeleteDialog] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);

  // LIVE MOBILE SWIPE FEEDBACK
  const [swipingMsgId, setSwipingMsgId] = useState(null);
  const [swipeOffset, setSwipeOffset] = useState(0);

  // CACHED PEER DETAILS (Refresh par 0ms mein naam dikhane ke liye)
  const [cachedPeer, setCachedPeer] = useState(() => {
    if (!chatId) return null;
    try {
      return JSON.parse(
        localStorage.getItem(`fixnear_chat_peer_${chatId}`) || "null",
      );
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (!chatId) return;
    try {
      const saved = JSON.parse(
        localStorage.getItem(`fixnear_chat_peer_${chatId}`) || "null",
      );
      setCachedPeer(saved);
    } catch {
      setCachedPeer(null);
    }
  }, [chatId]);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const messageRefs = useRef({});

  // MOBILE TOUCH
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const longPressTimer = useRef(null);
  const longPressTriggered = useRef(false);

  // ======================================
  // ESCAPE KEY FOR POPUPS & LIGHTBOX
  // ======================================
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (lightboxImage) setLightboxImage(null);
        if (contextMenu) setContextMenu(null);
        if (deleteDialog && !actionLoading) setDeleteDialog(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxImage, contextMenu, deleteDialog, actionLoading]);

  // ======================================
  // FETCH MESSAGES + SOCKET + READ RECEIPTS
  // ======================================

  useEffect(() => {
    if (!chatId) return;

    let isActive = true;

    const fetchAndMarkRead = async () => {
      try {
        await dispatch(getMessagesThunk(chatId)).unwrap();

        if (isActive) {
          await dispatch(markMessagesAsReadThunk(chatId)).unwrap();
        }
      } catch (error) {
        console.error("Fetch / Mark Read Error:", error);
      }
    };

    fetchAndMarkRead();

    // RECEIVE MESSAGE
    const handleReceiveMessage = (newMessage) => {
      if (!newMessage) return;

      dispatch(addNewMessage(newMessage));

      const senderId =
        typeof newMessage.sender === "object"
          ? newMessage.sender?._id
          : newMessage.sender;

      if (String(senderId) !== String(currentUserIdRef.current)) {
        dispatch(markMessagesAsReadThunk(chatId));
      }
    };

    // MESSAGE DELETED
    const handleMessageDeleted = (data) => {
      if (!data) return;

      dispatch(
        applyMessageDeleted({
          ...data,
          isCurrentUser:
            data.scope === "me" &&
            String(data.userId) === String(currentUserIdRef.current),
        }),
      );
    };

    // MESSAGES SEEN
    const handleMessagesSeen = (data) => {
      if (!data) return;

      dispatch(applyMessagesSeen(data));
    };

    // JOIN CHAT ROOM (connect + reconnect dono par chalega)
    const joinChat = () => {
      socket.emit("join-chat", chatId, (response) => {
        if (!response?.success) {
          toast.error(response?.message || "Unable to join chat");
        }
      });
    };

    const handleConnectError = (error) => {
      console.error("Socket Connection Error:", error.message);
    };

    socket.on("receive-message", handleReceiveMessage);
    socket.on("message-deleted", handleMessageDeleted);
    socket.on("messages-seen", handleMessagesSeen);
    socket.on("connect", joinChat);
    socket.on("connect_error", handleConnectError);

    if (socket.connected) {
      joinChat();
    } else {
      socket.connect();
    }

    return () => {
      isActive = false;

      clearTimeout(longPressTimer.current);

      socket.emit("leave-chat", chatId);

      socket.off("receive-message", handleReceiveMessage);
      socket.off("message-deleted", handleMessageDeleted);
      socket.off("messages-seen", handleMessagesSeen);
      socket.off("connect", joinChat);
      socket.off("connect_error", handleConnectError);

      // IMPORTANT: socket.disconnect() yahan nahi karna
    };
  }, [dispatch, chatId]);

  // ======================================
  // AUTO SCROLL
  // ======================================

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // ======================================
  // IMAGE PREVIEW CLEANUP
  // ======================================

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // ======================================
  // SELECT IMAGE
  // ======================================

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2 MB");
      e.target.value = "";
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // ======================================
  // REMOVE IMAGE
  // ======================================

  const removeSelectedImage = () => {
    setSelectedImage(null);
    setImagePreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ======================================
  // MESSAGE PREVIEW
  // ======================================

  const getMessagePreview = (msg) => {
    if (!msg) return "";

    if (msg.isDeletedForEveryone) {
      return "This message was deleted";
    }

    if (msg.message) {
      return msg.message;
    }

    if (msg.image) {
      return "📷 Photo";
    }

    return "Message";
  };

  // ======================================
  // REPLY
  // ======================================

  const handleReply = (msg) => {
    if (!msg || msg.isDeletedForEveryone) return;

    setReplyingTo(msg);
    setContextMenu(null);

    setTimeout(() => {
      document.getElementById("message-input")?.focus();
    }, 100);
  };

  const cancelReply = () => {
    setReplyingTo(null);
  };

  // ======================================
  // SCROLL TO ORIGINAL MESSAGE
  // ======================================

  const scrollToMessage = (messageId) => {
    if (!messageId) return;

    const element = messageRefs.current[messageId];

    if (!element) {
      toast.error("Original message not found");
      return;
    }

    element.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    element.classList.remove("fx-flash");
    // reflow so the animation can restart on repeated clicks
    void element.offsetWidth;
    element.classList.add("fx-flash");

    setTimeout(() => {
      element.classList.remove("fx-flash");
    }, 1600);
  };

  // ======================================
  // CONTEXT MENU
  // ======================================

  const openMessageMenu = (msg, x, y) => {
    if (!msg || msg.isDeletedForEveryone) return;

    const menuWidth = 195;
    const menuHeight = 175;

    const left = Math.max(10, Math.min(x, window.innerWidth - menuWidth - 10));

    const top = Math.max(10, Math.min(y, window.innerHeight - menuHeight - 10));

    setContextMenu({
      message: msg,
      x: left,
      y: top,
    });
  };

  const handleContextMenu = (e, msg) => {
    e.preventDefault();
    openMessageMenu(msg, e.clientX, e.clientY);
  };

  // ======================================
  // MOBILE LONG PRESS + LIVE SWIPE
  // ======================================

  const handleTouchStart = (e, msg) => {
    if (msg?.isDeletedForEveryone) return;

    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;

    longPressTriggered.current = false;
    setSwipingMsgId(msg._id);
    setSwipeOffset(0);

    clearTimeout(longPressTimer.current);

    longPressTimer.current = setTimeout(() => {
      longPressTriggered.current = true;
      setSwipingMsgId(null);
      setSwipeOffset(0);

      openMessageMenu(msg, touchStartX.current, touchStartY.current);
    }, 550);
  };

  const handleTouchMove = (e) => {
    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;

    const deltaX = currentX - touchStartX.current;
    const movedX = Math.abs(deltaX);
    const movedY = Math.abs(currentY - touchStartY.current);

    if (movedX > 10 || movedY > 10) {
      clearTimeout(longPressTimer.current);
    }

    if (deltaX > 0 && movedY < 35) {
      setSwipeOffset(Math.min(deltaX * 0.65, 68));
    }
  };

  const handleTouchEnd = (e, msg) => {
    clearTimeout(longPressTimer.current);
    setSwipingMsgId(null);
    setSwipeOffset(0);

    if (longPressTriggered.current) {
      longPressTriggered.current = false;
      return;
    }

    const endX = e.changedTouches[0].clientX;
    const difference = endX - touchStartX.current;

    if (difference > 75) {
      handleReply(msg);
    }
  };

  const handleTouchCancel = () => {
    clearTimeout(longPressTimer.current);
    setSwipingMsgId(null);
    setSwipeOffset(0);
  };

  // ======================================
  // OPEN DELETE POPUP
  // ======================================

  const handleDeleteMessage = (msg, scope) => {
    if (!msg?._id) return;

    setContextMenu(null);

    setDeleteDialog({
      message: msg,
      scope,
    });
  };

  // ======================================
  // CONFIRM DELETE
  // ======================================

  const confirmDeleteMessage = async () => {
    if (!deleteDialog?.message?._id) return;

    const { message: msg, scope } = deleteDialog;

    try {
      if (scope === "me") {
        await dispatch(deleteMessageForMeThunk(msg._id)).unwrap();

        toast.success("Message deleted for you");
      } else {
        await dispatch(deleteMessageForEveryoneThunk(msg._id)).unwrap();

        toast.success("Message deleted for everyone");
      }

      setDeleteDialog(null);

      if (replyingTo?._id === msg._id) {
        setReplyingTo(null);
      }
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Unable to delete message",
      );
    }
  };

  // ======================================
  // SEND MESSAGE
  // ======================================

  const handleSendMessage = async (e) => {
    e?.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage && !selectedImage) return;

    try {
      await dispatch(
        sendMessageThunk({
          chatId,
          message: trimmedMessage,
          image: selectedImage,
          replyTo: replyingTo?._id || null,
        }),
      ).unwrap();

      setMessage("");
      setReplyingTo(null);
      removeSelectedImage();
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Message send failed",
      );
    }
  };

  // ======================================
  // HEADER DETAILS (REFRESH-SAFE)
  // ======================================

  const booking = chat?.booking;
  const participants = chat?.participants || [];

  // 1. Populated participants mein se doosra user dhoondho (sirf jab currentUserId pata ho)
  const otherParticipant =
    currentUserId && participants.length > 0
      ? participants.find((participant) => {
          const participantId =
            typeof participant === "object" ? participant?._id : participant;

          return (
            participantId && String(participantId) !== String(currentUserId)
          );
        })
      : null;

  // 2. Fallback: Messages mein doosre sender ka naam/photo dhoondho
  const otherMessageSender =
    currentUserId && Array.isArray(messages)
      ? messages.find((m) => {
          const sId =
            typeof m?.sender === "object" ? m?.sender?._id : m?.sender;
          return (
            sId &&
            String(sId) !== String(currentUserId) &&
            typeof m?.sender === "object" &&
            m?.sender?.name
          );
        })?.sender
      : null;

  // 3. Cached peer fallback ke saath final naam, photo aur service resolve karo
  const participantName =
    (typeof otherParticipant === "object" && otherParticipant?.name) ||
    otherMessageSender?.name ||
    cachedPeer?.name ||
    "FixNear Member";

  const participantPhoto =
    (typeof otherParticipant === "object" && otherParticipant?.profilePhoto) ||
    otherMessageSender?.profilePhoto ||
    cachedPeer?.profilePhoto ||
    null;

  const serviceName =
    booking?.service || cachedPeer?.service || "Repair Service";

  // Jab bhi fresh name/photo/service mile, localStorage mein save karo taaki refresh par turant mile
  useEffect(() => {
    if (!chatId) return;

    const freshName =
      (typeof otherParticipant === "object" && otherParticipant?.name) ||
      otherMessageSender?.name ||
      null;

    const freshPhoto =
      (typeof otherParticipant === "object" &&
        otherParticipant?.profilePhoto) ||
      otherMessageSender?.profilePhoto ||
      null;

    const freshService = booking?.service || null;

    if (freshName || freshService) {
      const updated = {
        name: freshName || cachedPeer?.name || null,
        profilePhoto: freshPhoto || cachedPeer?.profilePhoto || null,
        service: freshService || cachedPeer?.service || null,
      };

      if (
        updated.name !== cachedPeer?.name ||
        updated.profilePhoto !== cachedPeer?.profilePhoto ||
        updated.service !== cachedPeer?.service
      ) {
        setCachedPeer(updated);
        try {
          localStorage.setItem(
            `fixnear_chat_peer_${chatId}`,
            JSON.stringify(updated),
          );
        } catch {
          // ignore storage quota errors
        }
      }
    }
  }, [
    chatId,
    otherParticipant,
    otherMessageSender,
    booking?.service,
    cachedPeer,
  ]);

  const participantInitial = participantName.charAt(0).toUpperCase();

  const canSend = !actionLoading && (message.trim() || selectedImage);

  // ======================================
  // DATE FORMATTING
  // ======================================

  const formatTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // ======================================
  // UI
  // ======================================

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

        .fx-display { font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; }

        /* ---------- KEYFRAMES ---------- */
        @keyframes fxShellIn {
          0%   { opacity: 0; transform: translateY(26px) scale(0.98); }
          70%  { opacity: 1; transform: translateY(-3px) scale(1.002); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fxHeaderIn {
          from { opacity: 0; transform: translateY(-16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fxFooterIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fxMsgRight {
          0%   { opacity: 0; transform: translateX(22px) scale(0.94); }
          100% { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes fxMsgLeft {
          0%   { opacity: 0; transform: translateX(-22px) scale(0.94); }
          100% { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes fxDateIn {
          from { opacity: 0; transform: scaleX(0.6); }
          to   { opacity: 1; transform: scaleX(1); }
        }
        @keyframes fxSlideDown {
          from { opacity: 0; transform: translateY(-12px); max-height: 0; }
          to   { opacity: 1; transform: translateY(0); max-height: 120px; }
        }
        @keyframes fxPop {
          0%   { opacity: 0; transform: scale(0.6); }
          70%  { opacity: 1; transform: scale(1.08); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes fxTick {
          0%   { transform: scale(0.4) rotate(-20deg); opacity: 0; }
          70%  { transform: scale(1.25) rotate(4deg); opacity: 1; }
          100% { transform: scale(1) rotate(0); opacity: 1; }
        }
        @keyframes fxMenuIn {
          0%   { opacity: 0; transform: scale(0.82); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes fxItemIn {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes fxFade {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes fxDialogIn {
          0%   { opacity: 0; transform: translateY(26px) scale(0.92); }
          65%  { opacity: 1; transform: translateY(-4px) scale(1.01); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fxShake {
          0%, 100% { transform: rotate(0); }
          20% { transform: rotate(-12deg); }
          40% { transform: rotate(10deg); }
          60% { transform: rotate(-6deg); }
          80% { transform: rotate(4deg); }
        }
        @keyframes fxFloat {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-10px); }
        }
        @keyframes fxSpin {
          to { transform: rotate(360deg); }
        }
        @keyframes fxTwinkle {
          0%, 100% { transform: scale(1) rotate(0); opacity: 1; }
          50%      { transform: scale(1.25) rotate(14deg); opacity: 0.75; }
        }
        @keyframes fxDot {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.45; }
          40%           { transform: translateY(-9px); opacity: 1; }
        }
        @keyframes fxPing {
          0%   { transform: scale(1); opacity: 0.7; }
          80%, 100% { transform: scale(2.4); opacity: 0; }
        }
        @keyframes fxSend {
          0%   { box-shadow: 0 8px 20px rgba(37,99,235,0.30), 0 0 0 0 rgba(37,99,235,0.45); }
          70%  { box-shadow: 0 8px 20px rgba(37,99,235,0.30), 0 0 0 12px rgba(37,99,235,0); }
          100% { box-shadow: 0 8px 20px rgba(37,99,235,0.30), 0 0 0 0 rgba(37,99,235,0); }
        }
        @keyframes fxShimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes fxFlash {
          0%   { box-shadow: 0 0 0 0 rgba(37,99,235,0.55); background: rgba(37,99,235,0.14); }
          100% { box-shadow: 0 0 0 14px rgba(37,99,235,0); background: rgba(37,99,235,0); }
        }

        /* ---------- ANIMATION CLASSES ---------- */
        .fx-shell    { animation: fxShellIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-header   { animation: fxHeaderIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.15s both; }
        .fx-footer   { animation: fxFooterIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.25s both; }
        .fx-msg-r    { animation: fxMsgRight 0.38s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-msg-l    { animation: fxMsgLeft 0.38s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-date     { animation: fxDateIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-reply-in { animation: fxSlideDown 0.3s cubic-bezier(0.22, 1, 0.36, 1) both; overflow: hidden; }
        .fx-pop      { animation: fxPop 0.4s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-tick     { animation: fxTick 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-menu     { animation: fxMenuIn 0.2s cubic-bezier(0.22, 1, 0.36, 1) both; transform-origin: top left; }
        .fx-item     { animation: fxItemIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-backdrop { animation: fxFade 0.25s ease both; }
        .fx-dialog   { animation: fxDialogIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-shake    { animation: fxShake 0.6s ease 0.35s both; }
        .fx-float    { animation: fxFloat 4.5s ease-in-out infinite; }
        .fx-orbit    { animation: fxSpin 18s linear infinite; }
        .fx-twinkle  { animation: fxTwinkle 2.4s ease-in-out infinite; }
        .fx-dot      { animation: fxDot 1.2s ease-in-out infinite; }
        .fx-ping     { animation: fxPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite; }
        .fx-send-on  { animation: fxSend 1.6s ease-out infinite; }
        .fx-flash    { animation: fxFlash 1.5s ease-out both; }

        .fx-shimmer-line {
          background: linear-gradient(90deg, #1D4ED8, #38BDF8, #E0F2FE, #38BDF8, #1D4ED8);
          background-size: 200% 100%;
          animation: fxShimmer 4s linear infinite;
        }

        .fx-header-bg {
          background:
            radial-gradient(circle at 90% 0%, rgba(125, 211, 252, 0.45), transparent 45%),
            linear-gradient(120deg, #1D4ED8 0%, #2563EB 55%, #0EA5E9 100%);
        }
        .fx-dots {
          background-image: radial-gradient(rgba(255, 255, 255, 0.16) 1.2px, transparent 1.2px);
          background-size: 18px 18px;
        }
        .fx-chat-bg {
          background-color: #EEF4FF;
          background-image: radial-gradient(rgba(37, 99, 235, 0.09) 1.2px, transparent 1.2px);
          background-size: 22px 22px;
        }

        .fx-scroll::-webkit-scrollbar { width: 6px; }
        .fx-scroll::-webkit-scrollbar-thumb { background: rgba(37, 99, 235, 0.25); border-radius: 999px; }
        .fx-scroll::-webkit-scrollbar-thumb:hover { background: rgba(37, 99, 235, 0.45); }

        @media (prefers-reduced-motion: reduce) {
          [class*="fx-"] { animation: none !important; }
        }
      `}</style>

      <div
        style={{ fontFamily: "'DM Sans', sans-serif" }}
        className="min-h-screen bg-gradient-to-b from-[#EAF2FF] to-[#F6F9FF] p-2 sm:p-5 lg:p-7"
      >
        {/* MAIN CHAT CONTAINER */}
        <div className="fx-shell mx-auto flex h-[calc(100dvh-16px)] max-w-6xl flex-col overflow-hidden rounded-[26px] bg-white shadow-[0_28px_80px_rgba(37,99,235,0.20)] sm:h-[calc(100dvh-40px)] sm:rounded-[30px]">
          {/* ================= HEADER ================= */}
          <header className="fx-header fx-header-bg relative z-10 overflow-hidden text-white">
            <div className="fx-dots pointer-events-none absolute inset-0" />

            <div className="relative flex items-center justify-between gap-3 px-3 py-3.5 sm:px-7 sm:py-4">
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  aria-label="Go back"
                  className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-sm transition-all duration-200 hover:-translate-x-0.5 hover:bg-white hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95"
                >
                  <ArrowLeft size={19} />
                </button>

                {/* PROFILE AVATAR */}
                <div className="relative shrink-0">
                  <div className="h-[52px] w-[52px] overflow-hidden rounded-full bg-white p-[2.5px] shadow-[0_8px_20px_rgba(15,23,80,0.30)]">
                    <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#DBEAFE]">
                      {participantPhoto ? (
                        <img
                          src={participantPhoto}
                          alt={participantName}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <span className="fx-display text-xl font-extrabold text-[#2563EB]">
                          {participantInitial}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="absolute bottom-0 right-0 flex h-3.5 w-3.5">
                    <span className="fx-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300" />
                    <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-[2.5px] border-[#1D4ED8] bg-emerald-400" />
                  </span>
                </div>

                {/* USER & SERVICE DETAILS */}
                <div className="min-w-0">
                  <h2 className="fx-display truncate text-base font-extrabold tracking-tight sm:text-xl">
                    {participantName}
                  </h2>

                  <div className="mt-1 flex items-center gap-2">
                    <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                      <Wrench size={11} className="shrink-0" />
                      <span className="truncate">{serviceName}</span>
                    </span>

                    <span className="hidden text-[11px] font-medium text-white/75 sm:block">
                      FixNear Chat
                    </span>
                  </div>
                </div>
              </div>

              {/* HEADER RIGHT */}
              <div className="flex shrink-0 items-center gap-2">
                <div className="hidden items-center gap-2 rounded-xl bg-white/15 px-3.5 py-2 backdrop-blur-sm sm:flex">
                  <ShieldCheck size={16} className="text-[#86EFAC]" />
                  <span className="text-xs font-bold">Secure chat</span>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white sm:hidden">
                  <MessageCircle size={18} />
                </div>
              </div>
            </div>

            <div className="fx-shimmer-line h-[3px]" />
          </header>

          {/* ================= CHAT BODY ================= */}
          <main className="fx-chat-bg fx-scroll relative flex-1 overflow-y-auto px-3 py-5 sm:px-8 sm:py-7">
            <div className="relative z-[1] mx-auto max-w-4xl">
              {loading ? (
                <div className="flex min-h-[360px] flex-col items-center justify-center">
                  <div className="relative flex h-20 w-20 items-center justify-center">
                    <span className="fx-orbit absolute inset-0 rounded-full border-2 border-dashed border-[#93C5FD]" />
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-[0_12px_28px_rgba(37,99,235,0.22)]">
                      <Loader2
                        className="animate-spin text-[#2563EB]"
                        size={26}
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="fx-dot h-2.5 w-2.5 rounded-full bg-[#2563EB]"
                        style={{ animationDelay: `${i * 0.16}s` }}
                      />
                    ))}
                  </div>

                  <p className="mt-3 text-sm font-semibold text-[#506386]">
                    Loading your conversation
                  </p>
                </div>
              ) : messages?.length === 0 ? (
                <div className="flex min-h-[360px] flex-col items-center justify-center px-4 text-center">
                  <div className="fx-float relative">
                    <span className="fx-orbit absolute -inset-4 rounded-full border-2 border-dashed border-[#BFDBFE]" />

                    <div className="relative flex h-24 w-24 items-center justify-center rounded-[30px] bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_18px_40px_rgba(37,99,235,0.35)]">
                      <MessageCircle size={40} strokeWidth={1.7} />
                    </div>

                    <span className="fx-twinkle absolute -right-3 -top-3 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-white bg-[#FEF3C7] text-[#F59E0B] shadow-md">
                      <Sparkles size={17} />
                    </span>
                  </div>

                  <h3 className="fx-display mt-9 text-2xl font-extrabold tracking-tight text-[#0B1B3A]">
                    Start the conversation
                  </h3>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-[#506386]">
                    Ask about your repair, share a photo of the problem, or
                    confirm the details with {participantName}.
                  </p>

                  <div className="mt-6 flex items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-[0_6px_18px_rgba(37,99,235,0.12)]">
                    <span className="relative flex h-2 w-2">
                      <span className="fx-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                    </span>
                    <span className="text-xs font-semibold text-[#1D4ED8]">
                      Your messages will show up here
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg, index) => {
                    const senderId =
                      typeof msg.sender === "object"
                        ? msg.sender?._id
                        : msg.sender;

                    const isOwnMessage =
                      currentUserId &&
                      String(senderId) === String(currentUserId);

                    const isDeleted = msg.isDeletedForEveryone;

                    const hasImage = Boolean(msg.image) && !isDeleted;

                    const repliedMessage =
                      typeof msg.replyTo === "object" ? msg.replyTo : null;

                    const showDate =
                      index === 0 ||
                      formatDate(messages[index - 1]?.createdAt) !==
                        formatDate(msg.createdAt);

                    const isSwipingThis = swipingMsgId === msg._id;

                    return (
                      <React.Fragment key={msg._id || index}>
                        {/* DATE DIVIDER */}
                        {showDate && (
                          <div className="fx-date flex items-center gap-3 py-3">
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[#BFDBFE]" />

                            <span className="rounded-full bg-white px-4 py-1 text-[11px] font-bold text-[#1D4ED8] shadow-[0_4px_12px_rgba(37,99,235,0.12)]">
                              {formatDate(msg.createdAt)}
                            </span>

                            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[#BFDBFE]" />
                          </div>
                        )}

                        {/* MESSAGE ROW */}
                        <div
                          ref={(element) => {
                            if (element && msg._id) {
                              messageRefs.current[msg._id] = element;
                            }
                          }}
                          onContextMenu={(e) => handleContextMenu(e, msg)}
                          onTouchStart={(e) => handleTouchStart(e, msg)}
                          onTouchMove={handleTouchMove}
                          onTouchEnd={(e) => handleTouchEnd(e, msg)}
                          onTouchCancel={handleTouchCancel}
                          style={
                            isSwipingThis && swipeOffset > 0
                              ? {
                                  transform: `translateX(${swipeOffset}px)`,
                                  transition: "none",
                                }
                              : {
                                  transition:
                                    "transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
                                }
                          }
                          className={`${
                            isOwnMessage ? "fx-msg-r" : "fx-msg-l"
                          } group/row relative flex items-end gap-2 rounded-2xl ${
                            isOwnMessage ? "justify-end" : "justify-start"
                          }`}
                        >
                          {/* MOBILE SWIPE REPLY INDICATOR */}
                          {isSwipingThis && swipeOffset > 12 && (
                            <div
                              style={{
                                opacity: Math.min(swipeOffset / 45, 1),
                                transform: `scale(${Math.min(0.75 + swipeOffset / 180, 1.1)})`,
                              }}
                              className="pointer-events-none absolute -left-10 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-md"
                            >
                              <Reply size={15} />
                            </div>
                          )}

                          {/* DESKTOP QUICK REPLY BUTTON (OWN MESSAGE) */}
                          {isOwnMessage && !isDeleted && (
                            <button
                              type="button"
                              onClick={() => handleReply(msg)}
                              title="Reply"
                              aria-label="Reply"
                              className="mb-2 hidden h-8 w-8 translate-x-2 items-center justify-center rounded-full bg-white text-[#6B7C99] opacity-0 shadow-[0_4px_12px_rgba(37,99,235,0.15)] transition-all duration-200 hover:scale-110 hover:bg-[#2563EB] hover:text-white group-hover/row:translate-x-0 group-hover/row:opacity-100 sm:flex"
                            >
                              <Reply size={14} />
                            </button>
                          )}

                          {/* MESSAGE BUBBLE */}
                          <div
                            style={
                              isOwnMessage && !isDeleted && !hasImage
                                ? {
                                    boxShadow:
                                      "0 10px 26px rgba(37,99,235,0.28), inset 0 1px 0 rgba(255,255,255,0.28)",
                                  }
                                : undefined
                            }
                            className={`relative max-w-[88%] transition-transform duration-200 hover:-translate-y-0.5 sm:max-w-[66%] ${
                              isDeleted
                                ? "rounded-2xl border border-dashed border-[#C7D6EE] bg-white/70"
                                : hasImage
                                  ? "overflow-hidden rounded-2xl bg-white shadow-[0_10px_28px_rgba(37,99,235,0.14)]"
                                  : isOwnMessage
                                    ? "rounded-2xl rounded-br-[5px] bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white"
                                    : "rounded-2xl rounded-bl-[5px] bg-white text-[#0B1B3A] shadow-[0_8px_22px_rgba(37,99,235,0.10)]"
                            }`}
                          >
                            {/* SENDER NAME (INCOMING) */}
                            {!isOwnMessage && !isDeleted && (
                              <p className="px-4 pt-3 text-[11px] font-bold text-[#2563EB]">
                                {msg.sender?.name || "Participant"}
                              </p>
                            )}

                            {/* REPLY PREVIEW */}
                            {repliedMessage && (
                              <button
                                type="button"
                                onClick={() =>
                                  scrollToMessage(repliedMessage._id)
                                }
                                className={`mx-2 mt-2 block w-[calc(100%-16px)] rounded-xl border-l-[3px] px-3 py-2 text-left transition ${
                                  isOwnMessage && !hasImage
                                    ? "border-white/80 bg-white/15 hover:bg-white/25"
                                    : "border-[#2563EB] bg-[#EAF2FF] hover:bg-[#DBEAFE]"
                                }`}
                              >
                                <div className="flex items-center gap-1.5">
                                  <Reply
                                    size={11}
                                    className={
                                      isOwnMessage && !hasImage
                                        ? "text-white/90"
                                        : "text-[#2563EB]"
                                    }
                                  />

                                  <p
                                    className={`text-[11px] font-bold ${
                                      isOwnMessage && !hasImage
                                        ? "text-white/95"
                                        : "text-[#1D4ED8]"
                                    }`}
                                  >
                                    {repliedMessage.sender?.name ||
                                      "Participant"}
                                  </p>
                                </div>

                                <p
                                  className={`mt-1 line-clamp-2 text-xs font-medium ${
                                    isOwnMessage && !hasImage
                                      ? "text-white/95"
                                      : "text-[#506386]"
                                  }`}
                                >
                                  {getMessagePreview(repliedMessage)}
                                </p>
                              </button>
                            )}

                            {/* DELETED MESSAGE */}
                            {isDeleted ? (
                              <div className="flex items-center gap-2 px-4 py-3">
                                <Trash2 size={14} className="text-[#9BA9C2]" />
                                <p className="text-xs font-medium italic text-[#9BA9C2]">
                                  This message was deleted
                                </p>
                              </div>
                            ) : (
                              <>
                                {/* IMAGE WITH LIGHTBOX */}
                                {msg.image && (
                                  <div
                                    onClick={() => setLightboxImage(msg.image)}
                                    className="group/img relative block cursor-zoom-in overflow-hidden p-2"
                                  >
                                    <img
                                      src={msg.image}
                                      alt="Chat attachment"
                                      className="max-h-80 w-full rounded-xl bg-[#EAF2FF] object-contain transition-transform duration-300 group-hover/img:scale-[1.03]"
                                      onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                      }}
                                    />
                                    <div className="pointer-events-none absolute bottom-4 right-4 flex h-8 w-8 items-center justify-center rounded-xl bg-[#0B1B3A]/70 text-white opacity-0 backdrop-blur-xs transition-opacity duration-200 group-hover/img:opacity-100">
                                      <ZoomIn size={15} />
                                    </div>
                                  </div>
                                )}

                                {/* TEXT */}
                                {msg.message && (
                                  <p
                                    className={`whitespace-pre-wrap break-words px-4 text-[13px] font-medium leading-6 sm:text-sm ${
                                      hasImage
                                        ? "pb-1 pt-1 text-[#0B1B3A]"
                                        : "py-3"
                                    }`}
                                  >
                                    {msg.message}
                                  </p>
                                )}
                              </>
                            )}

                            {/* TIME + READ RECEIPT */}
                            <div
                              className={`flex items-center justify-end gap-1.5 px-4 pb-2.5 pt-0.5 text-[10px] font-semibold ${
                                isDeleted || hasImage
                                  ? "text-[#9BA9C2]"
                                  : isOwnMessage
                                    ? "text-white/80"
                                    : "text-[#9BA9C2]"
                              }`}
                            >
                              <span>{formatTime(msg.createdAt)}</span>

                              {isOwnMessage &&
                                !isDeleted &&
                                (msg.isRead ? (
                                  <CheckCheck
                                    key="read"
                                    size={15}
                                    className={`fx-tick ${
                                      hasImage
                                        ? "text-[#2563EB]"
                                        : "text-[#A7F3D0]"
                                    }`}
                                    strokeWidth={2.6}
                                  />
                                ) : (
                                  <Check
                                    key="sent"
                                    size={14}
                                    className={
                                      hasImage
                                        ? "text-[#9BA9C2]"
                                        : "text-white/80"
                                    }
                                    strokeWidth={2.5}
                                  />
                                ))}
                            </div>
                          </div>

                          {/* DESKTOP QUICK REPLY BUTTON (INCOMING MESSAGE) */}
                          {!isOwnMessage && !isDeleted && (
                            <button
                              type="button"
                              onClick={() => handleReply(msg)}
                              title="Reply"
                              aria-label="Reply"
                              className="mb-2 hidden h-8 w-8 -translate-x-2 items-center justify-center rounded-full bg-white text-[#6B7C99] opacity-0 shadow-[0_4px_12px_rgba(37,99,235,0.15)] transition-all duration-200 hover:scale-110 hover:bg-[#2563EB] hover:text-white group-hover/row:translate-x-0 group-hover/row:opacity-100 sm:flex"
                            >
                              <Reply size={14} />
                            </button>
                          )}
                        </div>
                      </React.Fragment>
                    );
                  })}

                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>
          </main>

          {/* ================= IMAGE PREVIEW ================= */}
          {imagePreview && (
            <div className="fx-reply-in border-t border-[#DBEAFE] bg-white px-4 py-3 sm:px-7">
              <div className="mx-auto flex max-w-4xl items-center gap-3">
                <div className="fx-pop relative shrink-0">
                  <img
                    src={imagePreview}
                    alt="Selected image"
                    className="h-16 w-16 rounded-2xl border-2 border-[#BFDBFE] bg-[#EAF2FF] object-cover shadow-[0_6px_16px_rgba(37,99,235,0.18)]"
                  />

                  <button
                    type="button"
                    onClick={removeSelectedImage}
                    aria-label="Remove image"
                    className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#0B1B3A] text-white shadow-md transition hover:rotate-90 hover:bg-[#D64545]"
                  >
                    <X size={13} />
                  </button>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#0B1B3A]">
                    Image attached
                  </p>

                  <p className="mt-0.5 truncate text-xs text-[#6B7C99]">
                    {selectedImage?.name || "Ready to send"}
                  </p>
                </div>

                <span className="rounded-lg bg-[#EAF2FF] px-3 py-1.5 text-[11px] font-bold text-[#1D4ED8]">
                  Ready to send
                </span>
              </div>
            </div>
          )}

          {/* ================= REPLY PREVIEW ================= */}
          {replyingTo && (
            <div
              key={replyingTo._id}
              className="fx-reply-in border-t border-[#DBEAFE] bg-gradient-to-r from-[#EAF2FF] to-[#F6FAFF] px-4 py-3 sm:px-7"
            >
              <div className="mx-auto flex max-w-4xl items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-[0_6px_16px_rgba(37,99,235,0.30)]">
                  <CornerUpLeft size={18} />
                </div>

                <div className="min-w-0 flex-1 border-l-[3px] border-[#2563EB] pl-3">
                  <p className="text-xs font-bold text-[#1D4ED8]">
                    Replying to {replyingTo.sender?.name || "message"}
                  </p>

                  <p className="mt-0.5 truncate text-xs text-[#506386]">
                    {getMessagePreview(replyingTo)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={cancelReply}
                  aria-label="Cancel reply"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#6B7C99] transition hover:rotate-90 hover:bg-white hover:text-[#1D4ED8]"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          )}

          {/* ================= COMPOSER ================= */}
          <footer className="fx-footer border-t border-[#DBEAFE] bg-white px-3 py-3.5 sm:px-7 sm:py-4">
            <form onSubmit={handleSendMessage} className="mx-auto max-w-4xl">
              <div className="flex items-end gap-2.5 sm:gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageSelect}
                  className="hidden"
                />

                {/* ATTACH */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="group flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#2563EB] transition-all duration-200 hover:bg-[#2563EB] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-95"
                  title="Attach image"
                  aria-label="Attach image"
                >
                  <Paperclip
                    size={19}
                    className="transition-transform duration-200 group-hover:-rotate-45"
                  />
                </button>

                {/* INPUT */}
                <div className="flex min-h-12 flex-1 items-center rounded-2xl border-2 border-transparent bg-[#EEF4FF] px-4 transition-all duration-200 focus-within:border-[#2563EB] focus-within:bg-white focus-within:shadow-[0_0_0_5px_rgba(37,99,235,0.12)]">
                  <textarea
                    id="message-input"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter" &&
                        !e.shiftKey &&
                        !e.nativeEvent.isComposing
                      ) {
                        e.preventDefault();
                        handleSendMessage(e);
                      }
                    }}
                    placeholder="Write a message..."
                    rows={1}
                    className="max-h-28 min-h-11 w-full resize-none bg-transparent py-3 text-sm font-medium text-[#0B1B3A] outline-none placeholder:text-[#9BA9C2]"
                  />
                </div>

                {/* SEND */}
                <button
                  type="submit"
                  disabled={
                    actionLoading || (!message.trim() && !selectedImage)
                  }
                  className={`group flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 ${
                    canSend ? "fx-send-on" : ""
                  }`}
                  title="Send message"
                  aria-label="Send message"
                >
                  {actionLoading ? (
                    <Loader2 size={19} className="animate-spin" />
                  ) : (
                    <Send
                      size={18}
                      className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1 group-active:translate-x-3 group-active:-translate-y-2"
                    />
                  )}
                </button>
              </div>

              <div className="mt-2.5 flex items-center justify-between px-1">
                <p className="text-[10px] font-medium text-[#8A98B3]">
                  Enter to send, Shift + Enter for a new line, right-click or
                  swipe a message to reply
                </p>

                <p className="hidden items-center gap-1.5 text-[10px] font-medium text-[#8A98B3] sm:flex">
                  <ImagePlus size={12} className="text-[#2563EB]" />
                  JPG, PNG or WebP, up to 2 MB
                </p>
              </div>
            </form>
          </footer>
        </div>

        {/* ================= IMAGE LIGHTBOX MODAL ================= */}
        {lightboxImage && (
          <div
            onClick={() => setLightboxImage(null)}
            className="fx-backdrop fixed inset-0 z-[220] flex items-center justify-center bg-[#0B1B3A]/80 p-4 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="fx-dialog relative max-h-[90vh] max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#0B1B3A] p-2 shadow-2xl"
            >
              <div className="absolute right-4 top-4 z-10 flex items-center gap-2">
                <a
                  href={lightboxImage}
                  target="_blank"
                  rel="noreferrer"
                  title="Open original"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition hover:bg-[#2563EB]"
                >
                  <ExternalLink size={17} />
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  aria-label="Close preview"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition hover:bg-[#D64545]"
                >
                  <X size={18} />
                </button>
              </div>

              <img
                src={lightboxImage}
                alt="Full preview"
                className="max-h-[84vh] w-auto rounded-2xl object-contain"
              />
            </div>
          </div>
        )}

        {/* ================= CONTEXT MENU ================= */}
        {contextMenu && (
          <div
            className="fixed inset-0 z-[100]"
            onClick={() => setContextMenu(null)}
          >
            <div
              className="fx-menu fixed min-w-[200px] overflow-hidden rounded-2xl border border-[#DBEAFE] bg-white p-1.5 shadow-[0_20px_55px_rgba(15,27,80,0.25)]"
              style={{
                left: contextMenu.x,
                top: contextMenu.y,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => handleReply(contextMenu.message)}
                style={{ animationDelay: "0.04s" }}
                className="fx-item group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#0B1B3A] transition hover:bg-[#EAF2FF] hover:text-[#1D4ED8]"
              >
                <Reply
                  size={16}
                  className="text-[#2563EB] transition-transform group-hover:-translate-x-0.5"
                />
                Reply
              </button>

              <div className="my-1 h-px bg-[#E4ECFA]" />

              <button
                type="button"
                onClick={() => handleDeleteMessage(contextMenu.message, "me")}
                style={{ animationDelay: "0.09s" }}
                className="fx-item group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#0B1B3A] transition hover:bg-[#EAF2FF]"
              >
                <Trash2
                  size={16}
                  className="text-[#6B7C99] transition-transform group-hover:-rotate-12"
                />
                Delete for me
              </button>

              {String(
                typeof contextMenu.message.sender === "object"
                  ? contextMenu.message.sender?._id
                  : contextMenu.message.sender,
              ) === String(currentUserId) && (
                <button
                  type="button"
                  onClick={() =>
                    handleDeleteMessage(contextMenu.message, "everyone")
                  }
                  style={{ animationDelay: "0.14s" }}
                  className="fx-item group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#D64545] transition hover:bg-[#FDECEC]"
                >
                  <Trash2
                    size={16}
                    className="transition-transform group-hover:-rotate-12"
                  />
                  Delete for everyone
                </button>
              )}
            </div>
          </div>
        )}

        {/* ================= CUSTOM DELETE POPUP ================= */}
        {deleteDialog && (
          <div className="fx-backdrop fixed inset-0 z-[200] flex items-center justify-center bg-[#0B1B3A]/55 px-4 py-5 backdrop-blur-sm">
            <div
              className="fx-dialog w-full max-w-[420px] overflow-hidden rounded-[28px] bg-white shadow-[0_30px_90px_rgba(11,27,58,0.35)]"
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-dialog-title"
            >
              <div className="fx-shimmer-line h-1.5 w-full" />

              {/* POPUP HEADER */}
              <div className="relative flex flex-col items-center px-6 pb-5 pt-7 text-center">
                <button
                  type="button"
                  onClick={() => setDeleteDialog(null)}
                  disabled={actionLoading}
                  aria-label="Close"
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#EAF2FF] text-[#6B7C99] transition hover:rotate-90 hover:bg-[#DBEAFE] hover:text-[#1D4ED8] disabled:opacity-50"
                >
                  <X size={17} />
                </button>

                <div className="fx-shake flex h-[68px] w-[68px] items-center justify-center rounded-[23px] bg-gradient-to-br from-[#FDECEC] to-[#FFD9D9] text-[#D64545]">
                  <AlertTriangle size={30} strokeWidth={1.8} />
                </div>

                <h3
                  id="delete-dialog-title"
                  className="fx-display mt-5 text-2xl font-extrabold tracking-tight text-[#0B1B3A]"
                >
                  {deleteDialog.scope === "everyone"
                    ? "Delete for everyone?"
                    : "Delete this message?"}
                </h3>

                <p className="mt-2 max-w-[320px] text-sm leading-6 text-[#506386]">
                  {deleteDialog.scope === "everyone"
                    ? "This message will be removed from the conversation for both of you. If it has a photo, that goes too."
                    : "This message will only disappear for you. The other person will still see it."}
                </p>
              </div>

              {/* MESSAGE PREVIEW */}
              <div className="mx-5 mb-5 rounded-2xl border border-[#DBEAFE] bg-[#F3F7FF] p-3.5">
                <div className="mb-2 flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#2563EB] shadow-sm">
                    {deleteDialog.message.image ? (
                      <ImageIcon size={14} />
                    ) : (
                      <MessageCircle size={14} />
                    )}
                  </div>

                  <p className="text-xs font-bold text-[#6B7C99]">
                    Message preview
                  </p>
                </div>

                <p className="line-clamp-3 break-words text-sm font-semibold text-[#0B1B3A]">
                  {getMessagePreview(deleteDialog.message)}
                </p>

                {deleteDialog.message.image && (
                  <div className="mt-2 flex items-center gap-2 text-xs font-medium text-[#6B7C99]">
                    <ImageIcon size={13} className="text-[#2563EB]" />
                    Includes a photo
                  </div>
                )}
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex gap-3 border-t border-[#E4ECFA] bg-[#F8FAFF] px-5 py-4">
                <button
                  type="button"
                  onClick={() => setDeleteDialog(null)}
                  disabled={actionLoading}
                  className="flex-1 rounded-xl border border-[#CFE0FB] bg-white px-4 py-3 text-sm font-bold text-[#1D4ED8] transition hover:bg-[#EAF2FF] active:scale-[0.98] disabled:opacity-50"
                >
                  Keep message
                </button>

                <button
                  type="button"
                  onClick={confirmDeleteMessage}
                  disabled={actionLoading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#EF4444] to-[#D64545] px-4 py-3 text-sm font-bold text-white shadow-[0_10px_22px_rgba(214,69,69,0.30)] transition hover:-translate-y-0.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {actionLoading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      Delete
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
