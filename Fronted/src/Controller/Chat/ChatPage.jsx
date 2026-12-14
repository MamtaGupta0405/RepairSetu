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
  ArrowDown,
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

  // CUSTOM DELETE POPUP, LIGHTBOX & SCROLL BUTTON
  const [deleteDialog, setDeleteDialog] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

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
  const chatBodyRef = useRef(null);
  const fileInputRef = useRef(null);
  const messageRefs = useRef({});

  // MOBILE TOUCH
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const longPressTimer = useRef(null);
  const longPressTriggered = useRef(false);

  const quickStarters = [
    "What time can you visit today?",
    "What is the estimated repair cost?",
    "Let me share a photo of the issue",
  ];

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
  // AUTO SCROLL & SCROLL BUTTON DETECTION
  // ======================================

  const scrollToBottom = (behavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom("smooth");
  }, [messages]);

  const handleChatScroll = () => {
    const el = chatBodyRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distanceFromBottom > 240);
  };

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
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes fxShellIn {
          0%   { opacity: 0; transform: translateY(26px) scale(0.985); }
          70%  { opacity: 1; transform: translateY(-3px) scale(1.001); }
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
          from { opacity: 0; transform: scaleX(0.75); }
          to   { opacity: 1; transform: scaleX(1); }
        }
        @keyframes fxSlideDown {
          from { opacity: 0; transform: translateY(-10px); max-height: 0; }
          to   { opacity: 1; transform: translateY(0); max-height: 120px; }
        }
        @keyframes fxPop {
          0%   { opacity: 0; transform: scale(0.65); }
          70%  { opacity: 1; transform: scale(1.07); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes fxTick {
          0%   { transform: scale(0.4) rotate(-22deg); opacity: 0; }
          70%  { transform: scale(1.28) rotate(5deg); opacity: 1; }
          100% { transform: scale(1) rotate(0); opacity: 1; }
        }
        @keyframes fxMenuIn {
          0%   { opacity: 0; transform: scale(0.84); }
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
          0%   { opacity: 0; transform: translateY(24px) scale(0.93); }
          65%  { opacity: 1; transform: translateY(-3px) scale(1.01); }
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
          0%, 100% { transform: translateY(0px); }
          50%      { transform: translateY(-10px); }
        }
        @keyframes fxOrbFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50%      { transform: translateY(-10px) scale(1.04); }
        }
        @keyframes fxSpin {
          to { transform: rotate(360deg); }
        }
        @keyframes fxTwinkle {
          0%, 100% { transform: scale(1) rotate(0); opacity: 1; }
          50%      { transform: scale(1.24) rotate(14deg); opacity: 0.8; }
        }
        @keyframes fxDot {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.45; }
          40%           { transform: translateY(-9px); opacity: 1; }
        }
        @keyframes fxPing {
          0%   { transform: scale(1); opacity: 0.75; }
          80%, 100% { transform: scale(2.4); opacity: 0; }
        }
        @keyframes fxSend {
          0%   { box-shadow: 0 8px 20px rgba(13,59,56,0.32), 0 0 0 0 rgba(234,179,8,0.48); }
          70%  { box-shadow: 0 8px 20px rgba(13,59,56,0.32), 0 0 0 12px rgba(234,179,8,0); }
          100% { box-shadow: 0 8px 20px rgba(13,59,56,0.32), 0 0 0 0 rgba(234,179,8,0); }
        }
        @keyframes fxShimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes fxFlash {
          0%   { box-shadow: 0 0 0 0 rgba(234,179,8,0.65); background: rgba(234,179,8,0.22); }
          100% { box-shadow: 0 0 0 14px rgba(234,179,8,0); background: rgba(234,179,8,0); }
        }
        @keyframes fxBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .fx-shell          { animation: fxShellIn 0.65s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-header         { animation: fxHeaderIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both; }
        .fx-footer         { animation: fxFooterIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.2s both; }
        .fx-msg-r          { animation: fxMsgRight 0.36s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-msg-l          { animation: fxMsgLeft 0.36s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-date           { animation: fxDateIn 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-reply-in       { animation: fxSlideDown 0.28s cubic-bezier(0.22, 1, 0.36, 1) both; overflow: hidden; }
        .fx-pop            { animation: fxPop 0.38s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-tick           { animation: fxTick 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-menu           { animation: fxMenuIn 0.2s cubic-bezier(0.22, 1, 0.36, 1) both; transform-origin: top left; }
        .fx-item           { animation: fxItemIn 0.26s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-backdrop       { animation: fxFade 0.22s ease both; }
        .fx-dialog         { animation: fxDialogIn 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-shake          { animation: fxShake 0.6s ease 0.3s both; }
        .fx-float          { animation: fxFloat 4.5s ease-in-out infinite; }
        .fx-orb-float      { animation: fxOrbFloat 6.5s ease-in-out infinite; }
        .fx-orb-float-slow { animation: fxOrbFloat 7.5s ease-in-out 2s infinite; }
        .fx-orbit          { animation: fxSpin 22s linear infinite; }
        .fx-twinkle        { animation: fxTwinkle 2.4s ease-in-out infinite; }
        .fx-dot            { animation: fxDot 1.2s ease-in-out infinite; }
        .fx-ping           { animation: fxPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite; }
        .fx-send-on        { animation: fxSend 1.6s ease-out infinite; }
        .fx-flash          { animation: fxFlash 1.5s ease-out both; }

        /* Luxury Pill CTA (Forest Teal -> Metallic Gold Sweep + Shimmer) */
        .fx-luxury-pill {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.55);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }
        .fx-luxury-pill::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }
        .fx-luxury-pill:hover:not(:disabled)::before {
          transform: translateX(0);
        }
        .fx-luxury-pill:hover:not(:disabled) {
          color: #141413;
          box-shadow: 0 12px 26px -6px rgba(217, 119, 6, 0.45);
        }
        .fx-luxury-pill::after {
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
          animation: fxBtnShine 3.2s infinite;
          z-index: 1;
          pointer-events: none;
        }
        .fx-luxury-pill > * {
          position: relative;
          z-index: 2;
        }

        .fx-shimmer-line {
          background: linear-gradient(90deg, #0D3B38, #EAB308, #FACC15, #EAB308, #0D3B38);
          background-size: 200% 100%;
          animation: fxShimmer 4.5s linear infinite;
        }

        .fx-header-bg {
          background:
            radial-gradient(circle at 92% 0%, rgba(234, 179, 8, 0.25), transparent 45%),
            linear-gradient(125deg, #072422 0%, #0D3B38 55%, #134E4A 100%);
        }
        .fx-grid-overlay {
          background-image:
            linear-gradient(to right, rgba(234, 179, 8, 0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(234, 179, 8, 0.08) 1px, transparent 1px);
          background-size: 32px 32px;
        }
        .fx-chat-bg {
          background-color: #FAF9F6;
          background-image: radial-gradient(rgba(13, 59, 56, 0.08) 1.2px, transparent 1.2px);
          background-size: 22px 22px;
        }

        .fx-scroll::-webkit-scrollbar { width: 6px; }
        .fx-scroll::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #0D3B38, #D97706);
          border-radius: 999px;
        }

        @media (prefers-reduced-motion: reduce) {
          [class*="fx-"], [class*="fx-"]::before, [class*="fx-"]::after { animation: none !important; }
        }
      `}</style>

      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#F0F5F3] via-[#FAF9F6] to-[#F5F1E8] p-2 sm:p-5 lg:p-7"
      >
        {/* Ambient Animated Forest Teal & Metallic Gold Glow Orbs */}
        <div className="fx-orb-float pointer-events-none fixed -left-28 top-24 h-96 w-96 rounded-full bg-[#0D3B38]/[0.08] blur-3xl" />
        <div className="fx-orb-float-slow pointer-events-none fixed -right-28 bottom-16 h-96 w-96 rounded-full bg-[#EAB308]/[0.14] blur-3xl" />

        {/* MAIN FULL-WIDTH CHAT CONTAINER */}
        <div className="fx-shell relative z-10 mx-auto flex h-[calc(100dvh-16px)] max-w-5xl flex-col overflow-hidden rounded-[26px] border border-[#0D3B38]/14 bg-white shadow-[0_28px_80px_-14px_rgba(13,59,56,0.2)] sm:h-[calc(100dvh-40px)] sm:rounded-[30px] lg:h-[calc(100dvh-56px)]">
          {/* ================= HEADER ================= */}
          <header className="fx-header fx-header-bg relative z-10 shrink-0 overflow-hidden text-white">
            <div className="fx-grid-overlay pointer-events-none absolute inset-0" />
            <div className="fx-orbit pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full border-2 border-dashed border-[#EAB308]/25" />

            <div className="relative flex items-center justify-between gap-3 px-3.5 py-3.5 sm:px-7 sm:py-4">
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  aria-label="Go back"
                  className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-xs transition-all duration-200 hover:-translate-x-0.5 hover:border-[#EAB308] hover:bg-[#EAB308] hover:text-[#141413] active:scale-95"
                >
                  <ArrowLeft size={18} strokeWidth={2.4} />
                </button>

                {/* PROFILE AVATAR WITH METALLIC GOLD HALO */}
                <div className="relative shrink-0">
                  <div className="h-[52px] w-[52px] overflow-hidden rounded-full bg-gradient-to-br from-[#EAB308] via-[#FACC15] to-[#D97706] p-[2.5px] shadow-[0_8px_20px_rgba(7,36,34,0.45)] transition-transform duration-300 hover:scale-105">
                    <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#FAF9F6]">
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
                        <span className="text-xl font-extrabold text-[#0D3B38]">
                          {participantInitial}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="absolute bottom-0 right-0 flex h-3.5 w-3.5">
                    <span className="fx-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981]" />
                    <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-[2.5px] border-[#0D3B38] bg-[#10B981]" />
                  </span>
                </div>

                {/* USER & SERVICE DETAILS */}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate text-base font-extrabold tracking-tight text-white sm:text-xl">
                      {participantName}
                    </h2>
                    <span className="hidden rounded-full border border-[#10B981]/35 bg-[#10B981]/16 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 sm:inline">
                      Active
                    </span>
                  </div>

                  <div className="mt-1 flex items-center gap-2">
                    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#EAB308]/45 bg-[#EAB308]/12 px-3 py-0.5 text-[11px] font-bold text-[#FEF08A] backdrop-blur-xs">
                      <Wrench size={11} className="shrink-0 text-[#EAB308]" />
                      <span className="truncate">{serviceName}</span>
                    </span>

                    <span className="hidden text-[11px] font-semibold text-white/70 sm:block">
                      FixNear Direct
                    </span>
                  </div>
                </div>
              </div>

              {/* HEADER RIGHT */}
              <div className="flex shrink-0 items-center gap-2">
                <div className="hidden items-center gap-2 rounded-full border border-[#EAB308]/30 bg-white/10 px-4 py-2 backdrop-blur-xs sm:flex">
                  <ShieldCheck size={15} className="text-[#EAB308]" />
                  <span className="text-xs font-extrabold text-white">
                    Secure chat
                  </span>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EAB308]/35 bg-white/10 text-[#EAB308] sm:hidden">
                  <MessageCircle size={18} />
                </div>
              </div>
            </div>

            <div className="fx-shimmer-line h-[3px]" />
          </header>

          {/* ================= CHAT BODY ================= */}
          <main
            ref={chatBodyRef}
            onScroll={handleChatScroll}
            className="fx-chat-bg fx-scroll relative flex-1 overflow-y-auto px-3.5 py-5 sm:px-8 sm:py-7"
          >
            <div className="relative z-[1] mx-auto max-w-3xl">
              {loading ? (
                <div className="flex min-h-[360px] flex-col items-center justify-center">
                  <div className="relative flex h-20 w-20 items-center justify-center">
                    <span className="fx-orbit absolute inset-0 rounded-full border-2 border-dashed border-[#0D3B38]/35" />
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EAB308]/40 bg-white shadow-[0_12px_28px_rgba(13,59,56,0.14)]">
                      <Loader2
                        className="animate-spin text-[#0D3B38]"
                        size={26}
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="fx-dot h-2.5 w-2.5 rounded-full bg-[#0D3B38]"
                        style={{ animationDelay: `${i * 0.16}s` }}
                      />
                    ))}
                  </div>

                  <p className="mt-3 text-sm font-bold text-[#71717A]">
                    Loading your conversation
                  </p>
                </div>
              ) : messages?.length === 0 ? (
                <div className="flex min-h-[360px] flex-col items-center justify-center px-4 text-center">
                  <div className="fx-float relative">
                    <span className="fx-orbit absolute -inset-4 rounded-full border-2 border-dashed border-[#0D3B38]/25" />

                    <div className="relative flex h-24 w-24 items-center justify-center rounded-[30px] border border-[#EAB308]/50 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] text-white shadow-[0_20px_44px_-8px_rgba(13,59,56,0.34)]">
                      <MessageCircle
                        size={40}
                        strokeWidth={1.7}
                        className="text-[#EAB308]"
                      />
                    </div>

                    <span className="fx-twinkle absolute -right-3 -top-3 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#EAB308] text-[#141413] shadow-md">
                      <Sparkles size={17} />
                    </span>
                  </div>

                  <h3 className="mt-9 text-2xl font-extrabold tracking-tight text-[#141413]">
                    Start the conversation
                  </h3>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-[#71717A]">
                    Ask about your repair, share a photo of the problem, or
                    confirm the details with {participantName}.
                  </p>

                  {/* 1-Tap Quick Conversation Starters */}
                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    {quickStarters.map((starter) => (
                      <button
                        key={starter}
                        type="button"
                        onClick={() => {
                          setMessage(starter);
                          document.getElementById("message-input")?.focus();
                        }}
                        className="rounded-full border border-[#0D3B38]/16 bg-white px-4 py-2 text-xs font-extrabold text-[#0D3B38] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EAB308] hover:bg-[#0D3B38] hover:text-[#FEF08A] active:scale-95"
                      >
                        {starter}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {messages.map((msg, index) => {
                    const senderId =
                      typeof msg.sender === "object"
                        ? msg.sender?._id
                        : msg.sender;

                    const prevSenderId =
                      index > 0
                        ? typeof messages[index - 1]?.sender === "object"
                          ? messages[index - 1]?.sender?._id
                          : messages[index - 1]?.sender
                        : null;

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

                    const isFirstInIncomingGroup =
                      !isOwnMessage &&
                      (showDate || String(prevSenderId) !== String(senderId));

                    const isSwipingThis = swipingMsgId === msg._id;

                    return (
                      <React.Fragment key={msg._id || index}>
                        {/* DATE DIVIDER */}
                        {showDate && (
                          <div className="fx-date flex items-center gap-3 py-3">
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[#0D3B38]/15" />

                            <span className="rounded-full border border-[#0D3B38]/15 bg-white px-4 py-1 text-[11px] font-extrabold text-[#0D3B38] shadow-2xs">
                              {formatDate(msg.createdAt)}
                            </span>

                            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[#0D3B38]/15" />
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
                          } group/row relative flex items-end gap-2.5 rounded-2xl ${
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
                              className="pointer-events-none absolute -left-10 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#EAB308]/50 bg-[#0D3B38] text-[#EAB308] shadow-md"
                            >
                              <Reply size={15} />
                            </div>
                          )}

                          {/* INCOMING SENDER AVATAR BADGE */}
                          {!isOwnMessage && (
                            <div className="mb-1 w-7 shrink-0">
                              {isFirstInIncomingGroup ? (
                                <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border border-[#EAB308]/65 bg-[#0D3B38] text-[11px] font-extrabold text-[#FEF08A] shadow-2xs">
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
                                    participantInitial
                                  )}
                                </div>
                              ) : null}
                            </div>
                          )}

                          {/* DESKTOP QUICK REPLY BUTTON (OWN MESSAGE) */}
                          {isOwnMessage && !isDeleted && (
                            <button
                              type="button"
                              onClick={() => handleReply(msg)}
                              title="Reply"
                              aria-label="Reply"
                              className="mb-2 hidden h-8 w-8 translate-x-2 items-center justify-center rounded-full border border-[#0D3B38]/15 bg-white text-[#71717A] opacity-0 shadow-xs transition-all duration-200 hover:scale-110 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308] group-hover/row:translate-x-0 group-hover/row:opacity-100 sm:flex"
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
                                      "0 14px 28px -6px rgba(13,59,56,0.28), inset 0 1px 0 rgba(234,179,8,0.22)",
                                  }
                                : undefined
                            }
                            className={`relative max-w-[85%] transition-all duration-200 hover:-translate-y-0.5 sm:max-w-[68%] ${
                              isDeleted
                                ? "rounded-2xl border border-dashed border-[#0D3B38]/20 bg-white/85"
                                : hasImage
                                  ? "overflow-hidden rounded-2xl border border-[#0D3B38]/15 bg-white shadow-[0_10px_28px_rgba(13,59,56,0.12)]"
                                  : isOwnMessage
                                    ? "rounded-2xl rounded-br-[5px] border border-[#EAB308]/30 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] text-white"
                                    : "rounded-2xl rounded-bl-[5px] border border-[#0D3B38]/12 bg-white text-[#141413] shadow-[0_8px_22px_rgba(13,59,56,0.06)] hover:border-[#0D3B38]/30"
                            }`}
                          >
                            {/* SENDER NAME (FIRST MESSAGE IN GROUP) */}
                            {isFirstInIncomingGroup && !isDeleted && (
                              <p className="px-4 pt-3 text-[11px] font-extrabold text-[#B45309]">
                                {msg.sender?.name || participantName}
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
                                    ? "border-[#EAB308] bg-white/10 hover:bg-white/20"
                                    : "border-[#0D3B38] bg-[#FAF9F6] hover:bg-[#F0F5F3]"
                                }`}
                              >
                                <div className="flex items-center gap-1.5">
                                  <Reply
                                    size={11}
                                    className={
                                      isOwnMessage && !hasImage
                                        ? "text-[#EAB308]"
                                        : "text-[#0D3B38]"
                                    }
                                  />

                                  <p
                                    className={`text-[11px] font-extrabold ${
                                      isOwnMessage && !hasImage
                                        ? "text-[#FEF08A]"
                                        : "text-[#0D3B38]"
                                    }`}
                                  >
                                    {repliedMessage.sender?.name ||
                                      "Participant"}
                                  </p>
                                </div>

                                <p
                                  className={`mt-1 line-clamp-2 text-xs font-medium ${
                                    isOwnMessage && !hasImage
                                      ? "text-white/90"
                                      : "text-[#71717A]"
                                  }`}
                                >
                                  {getMessagePreview(repliedMessage)}
                                </p>
                              </button>
                            )}

                            {/* DELETED MESSAGE */}
                            {isDeleted ? (
                              <div className="flex items-center gap-2 px-4 py-3">
                                <Trash2 size={14} className="text-[#71717A]" />
                                <p className="text-xs font-medium italic text-[#71717A]">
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
                                      className="max-h-80 w-full rounded-xl bg-[#FAF9F6] object-contain transition-transform duration-300 group-hover/img:scale-[1.03]"
                                      onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                      }}
                                    />
                                    <div className="pointer-events-none absolute bottom-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border border-[#EAB308]/50 bg-[#072422]/85 text-[#EAB308] opacity-0 backdrop-blur-xs transition-opacity duration-200 group-hover/img:opacity-100">
                                      <ZoomIn size={15} />
                                    </div>
                                  </div>
                                )}

                                {/* TEXT */}
                                {msg.message && (
                                  <p
                                    className={`whitespace-pre-wrap break-words px-4 text-[13px] font-medium leading-6 sm:text-sm ${
                                      hasImage
                                        ? "pb-1 pt-1 text-[#141413]"
                                        : isFirstInIncomingGroup
                                          ? "pb-3 pt-1"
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
                              className={`flex items-center justify-end gap-1.5 px-4 pb-2.5 pt-0.5 text-[10px] font-bold ${
                                isDeleted || hasImage
                                  ? "text-[#71717A]"
                                  : isOwnMessage
                                    ? "text-white/75"
                                    : "text-[#71717A]"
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
                                        ? "text-[#0D3B38]"
                                        : "text-[#EAB308]"
                                    }`}
                                    strokeWidth={2.6}
                                  />
                                ) : (
                                  <Check
                                    key="sent"
                                    size={14}
                                    className={
                                      hasImage
                                        ? "text-[#71717A]"
                                        : "text-white/75"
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
                              className="mb-2 hidden h-8 w-8 -translate-x-2 items-center justify-center rounded-full border border-[#0D3B38]/15 bg-white text-[#71717A] opacity-0 shadow-xs transition-all duration-200 hover:scale-110 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308] group-hover/row:translate-x-0 group-hover/row:opacity-100 sm:flex"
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

            {/* FLOATING SCROLL TO BOTTOM BUTTON */}
            {showScrollBtn && (
              <button
                type="button"
                onClick={() => scrollToBottom("smooth")}
                aria-label="Scroll to latest messages"
                className="fx-pop sticky bottom-3 left-[calc(100%-48px)] z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#EAB308]/55 bg-[#0D3B38] text-[#EAB308] shadow-[0_10px_25px_rgba(13,59,56,0.32)] transition-transform hover:scale-110 active:scale-95"
              >
                <ArrowDown size={18} />
              </button>
            )}
          </main>

          {/* ================= IMAGE PREVIEW ================= */}
          {imagePreview && (
            <div className="fx-reply-in shrink-0 border-t border-[#0D3B38]/12 bg-white px-4 py-3 sm:px-7">
              <div className="mx-auto flex max-w-3xl items-center gap-3">
                <div className="fx-pop relative shrink-0">
                  <img
                    src={imagePreview}
                    alt="Selected image"
                    className="h-16 w-16 rounded-2xl border-2 border-[#EAB308]/70 bg-[#FAF9F6] object-cover shadow-sm"
                  />

                  <button
                    type="button"
                    onClick={removeSelectedImage}
                    aria-label="Remove image"
                    className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#141413] text-white shadow-md transition hover:rotate-90 hover:bg-red-600"
                  >
                    <X size={13} />
                  </button>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-[#141413]">
                    Image attached
                  </p>

                  <p className="mt-0.5 truncate text-xs font-medium text-[#71717A]">
                    {selectedImage?.name || "Ready to send"}
                  </p>
                </div>

                <span className="rounded-full border border-[#EAB308]/50 bg-[#0D3B38] px-3.5 py-1.5 text-[11px] font-extrabold text-[#FEF08A]">
                  Ready to send
                </span>
              </div>
            </div>
          )}

          {/* ================= REPLY PREVIEW ================= */}
          {replyingTo && (
            <div
              key={replyingTo._id}
              className="fx-reply-in shrink-0 border-t border-[#0D3B38]/12 bg-[#FAF9F6] px-4 py-3 sm:px-7"
            >
              <div className="mx-auto flex max-w-3xl items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-xs">
                  <CornerUpLeft size={18} />
                </div>

                <div className="min-w-0 flex-1 border-l-[3px] border-[#EAB308] pl-3">
                  <p className="text-xs font-extrabold text-[#0D3B38]">
                    Replying to {replyingTo.sender?.name || "message"}
                  </p>

                  <p className="mt-0.5 truncate text-xs font-medium text-[#71717A]">
                    {getMessagePreview(replyingTo)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={cancelReply}
                  aria-label="Cancel reply"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#71717A] transition hover:rotate-90 hover:bg-white hover:text-[#0D3B38]"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          )}

          {/* ================= COMPOSER ================= */}
          <footer className="fx-footer shrink-0 border-t border-[#0D3B38]/12 bg-white px-3.5 py-3.5 sm:px-7 sm:py-4">
            <form onSubmit={handleSendMessage} className="mx-auto max-w-3xl">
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
                  className="group flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#0D3B38]/18 bg-[#FAF9F6] text-[#0D3B38] transition-all duration-200 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308] active:scale-95"
                  title="Attach image"
                  aria-label="Attach image"
                >
                  <Paperclip
                    size={18}
                    className="transition-transform duration-200 group-hover:-rotate-45"
                  />
                </button>

                {/* INPUT */}
                <div className="flex min-h-12 flex-1 items-center rounded-[24px] border border-[#0D3B38]/16 bg-[#FAF9F6] px-4 transition-all duration-200 focus-within:border-[#0D3B38] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#EAB308]/25">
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
                    className="max-h-28 min-h-11 w-full resize-none bg-transparent py-3 text-sm font-medium text-[#141413] outline-none placeholder:text-[#71717A]"
                  />
                </div>

                {/* SEND */}
                <button
                  type="submit"
                  disabled={
                    actionLoading || (!message.trim() && !selectedImage)
                  }
                  className={`fx-luxury-pill group flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-[0_10px_22px_-6px_rgba(13,59,56,0.38)] active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 ${
                    canSend ? "fx-send-on" : ""
                  }`}
                  title="Send message"
                  aria-label="Send message"
                >
                  {actionLoading ? (
                    <Loader2
                      size={18}
                      className="animate-spin text-[#EAB308]"
                    />
                  ) : (
                    <Send
                      size={17}
                      className="text-[#EAB308] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#141413]"
                    />
                  )}
                </button>
              </div>

              <div className="mt-2.5 flex items-center justify-between px-1">
                <p className="text-[10px] font-medium text-[#71717A]">
                  Enter to send • Shift + Enter for new line • Right-click or
                  swipe to reply
                </p>

                <p className="hidden items-center gap-1.5 text-[10px] font-bold text-[#0D3B38] sm:flex">
                  <ImagePlus size={12} className="text-[#D97706]" />
                  JPG, PNG or WebP (max 2 MB)
                </p>
              </div>
            </form>
          </footer>
        </div>

        {/* ================= IMAGE LIGHTBOX MODAL ================= */}
        {lightboxImage && (
          <div
            onClick={() => setLightboxImage(null)}
            className="fx-backdrop fixed inset-0 z-[220] flex items-center justify-center bg-[#072422]/85 p-4 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="fx-dialog relative max-h-[90vh] max-w-4xl overflow-hidden rounded-[28px] border border-[#EAB308]/45 bg-[#072422] p-2 shadow-2xl"
            >
              <div className="absolute right-4 top-4 z-10 flex items-center gap-2">
                <a
                  href={lightboxImage}
                  target="_blank"
                  rel="noreferrer"
                  title="Open original"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EAB308]/40 bg-black/60 text-white backdrop-blur-md transition hover:bg-[#EAB308] hover:text-[#141413]"
                >
                  <ExternalLink size={17} />
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  aria-label="Close preview"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition hover:bg-red-600"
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
              className="fx-menu fixed min-w-[205px] overflow-hidden rounded-[22px] border border-[#0D3B38]/16 bg-white p-1.5 shadow-[0_22px_55px_-12px_rgba(13,59,56,0.25)]"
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
                className="fx-item group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-[#141413] transition hover:bg-[#FAF9F6] hover:text-[#0D3B38]"
              >
                <Reply
                  size={16}
                  className="text-[#0D3B38] transition-transform group-hover:-translate-x-0.5"
                />
                Reply
              </button>

              <div className="my-1 h-px bg-[#0D3B38]/10" />

              <button
                type="button"
                onClick={() => handleDeleteMessage(contextMenu.message, "me")}
                style={{ animationDelay: "0.09s" }}
                className="fx-item group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-[#141413] transition hover:bg-[#FAF9F6]"
              >
                <Trash2
                  size={16}
                  className="text-[#71717A] transition-transform group-hover:-rotate-12"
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
                  className="fx-item group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-red-600 transition hover:bg-red-50"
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
          <div className="fx-backdrop fixed inset-0 z-[200] flex items-center justify-center bg-[#072422]/65 px-4 py-5 backdrop-blur-md">
            <div
              className="fx-dialog w-full max-w-[420px] overflow-hidden rounded-[30px] border border-[#EAB308]/40 bg-white shadow-[0_32px_90px_rgba(7,36,34,0.4)]"
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-dialog-title"
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-[#B91C1C] to-[#DC2626]" />

              {/* POPUP HEADER */}
              <div className="relative flex flex-col items-center px-6 pb-5 pt-7 text-center">
                <button
                  type="button"
                  onClick={() => setDeleteDialog(null)}
                  disabled={actionLoading}
                  aria-label="Close"
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#0D3B38]/12 bg-[#FAF9F6] text-[#71717A] transition hover:rotate-90 hover:bg-[#0D3B38] hover:text-[#EAB308] disabled:opacity-50"
                >
                  <X size={17} />
                </button>

                <div className="fx-shake flex h-[68px] w-[68px] items-center justify-center rounded-[23px] border border-red-200 bg-red-50 text-red-600">
                  <AlertTriangle size={30} strokeWidth={1.8} />
                </div>

                <h3
                  id="delete-dialog-title"
                  className="mt-5 text-2xl font-extrabold tracking-tight text-[#141413]"
                >
                  {deleteDialog.scope === "everyone"
                    ? "Delete for everyone?"
                    : "Delete this message?"}
                </h3>

                <p className="mt-2 max-w-[320px] text-sm leading-6 text-[#71717A]">
                  {deleteDialog.scope === "everyone"
                    ? "This message will be removed from the conversation for both of you. If it has a photo, that goes too."
                    : "This message will only disappear for you. The other person will still see it."}
                </p>
              </div>

              {/* MESSAGE PREVIEW */}
              <div className="mx-5 mb-5 rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3.5">
                <div className="mb-2 flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#EAB308]/40 bg-[#0D3B38] text-[#EAB308] shadow-xs">
                    {deleteDialog.message.image ? (
                      <ImageIcon size={14} />
                    ) : (
                      <MessageCircle size={14} />
                    )}
                  </div>

                  <p className="text-xs font-extrabold text-[#71717A]">
                    Message preview
                  </p>
                </div>

                <p className="line-clamp-3 break-words text-sm font-bold text-[#141413]">
                  {getMessagePreview(deleteDialog.message)}
                </p>

                {deleteDialog.message.image && (
                  <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-[#71717A]">
                    <ImageIcon size={13} className="text-[#D97706]" />
                    Includes a photo
                  </div>
                )}
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex gap-3 border-t border-[#0D3B38]/10 bg-[#FAF9F6] px-5 py-4">
                <button
                  type="button"
                  onClick={() => setDeleteDialog(null)}
                  disabled={actionLoading}
                  className="flex-1 rounded-full border border-[#0D3B38]/18 bg-white px-4 py-3 text-sm font-extrabold text-[#0D3B38] transition hover:border-[#0D3B38] hover:bg-[#FAF9F6] active:scale-[0.98] disabled:opacity-50"
                >
                  Keep message
                </button>

                <button
                  type="button"
                  onClick={confirmDeleteMessage}
                  disabled={actionLoading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#B91C1C] to-[#DC2626] px-4 py-3 text-sm font-extrabold text-white shadow-[0_12px_24px_rgba(220,38,38,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_30px_rgba(220,38,38,0.38)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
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
