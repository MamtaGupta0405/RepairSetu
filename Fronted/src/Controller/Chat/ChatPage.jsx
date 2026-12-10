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

    return possibleUser?._id || possibleUser?.id || null;
  });

  const [message, setMessage] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [replyingTo, setReplyingTo] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);

  // CUSTOM DELETE POPUP
  const [deleteDialog, setDeleteDialog] = useState(null);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const messageRefs = useRef({});

  // MOBILE TOUCH
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const longPressTimer = useRef(null);
  const longPressTriggered = useRef(false);

  // ======================================
  // FETCH MESSAGES + SOCKET + READ RECEIPTS
  // ======================================

  useEffect(() => {
    if (!chatId) return;

    let isActive = true;

    // Fetch messages first, then mark received messages as read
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

      // If another participant sends a message
      // while this chat is open, mark it as read.
      if (String(senderId) !== String(currentUserId)) {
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
            String(data.userId) === String(currentUserId),
        }),
      );
    };

    // MESSAGES SEEN BY OTHER PARTICIPANT
    const handleMessagesSeen = (data) => {
      if (!data) return;

      dispatch(applyMessagesSeen(data));
    };

    // SOCKET CONNECT
    const handleConnect = () => {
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
    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);

    if (socket.connected) {
      handleConnect();
    } else {
      socket.connect();
    }

    return () => {
      isActive = false;

      clearTimeout(longPressTimer.current);

      if (socket.connected) {
        socket.emit("leave-chat", chatId);
      }

      socket.off("receive-message", handleReceiveMessage);
      socket.off("message-deleted", handleMessageDeleted);
      socket.off("messages-seen", handleMessagesSeen);
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);

      socket.disconnect();
    };
  }, [dispatch, chatId, currentUserId]);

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

    element.classList.add("ring-2", "ring-rose-400");

    setTimeout(() => {
      element.classList.remove("ring-2", "ring-rose-400");
    }, 1500);
  };

  // ======================================
  // CONTEXT MENU
  // ======================================

  const openMessageMenu = (msg, x, y) => {
    if (!msg || msg.isDeletedForEveryone) return;

    const menuWidth = 190;
    const menuHeight = 170;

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
  // MOBILE LONG PRESS + SWIPE
  // ======================================

  const handleTouchStart = (e, msg) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;

    longPressTriggered.current = false;

    clearTimeout(longPressTimer.current);

    longPressTimer.current = setTimeout(() => {
      longPressTriggered.current = true;

      openMessageMenu(msg, touchStartX.current, touchStartY.current);
    }, 550);
  };

  const handleTouchMove = (e) => {
    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;

    const movedX = Math.abs(currentX - touchStartX.current);
    const movedY = Math.abs(currentY - touchStartY.current);

    if (movedX > 10 || movedY > 10) {
      clearTimeout(longPressTimer.current);
    }
  };

  const handleTouchEnd = (e, msg) => {
    clearTimeout(longPressTimer.current);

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

      // Clear reply preview if the selected message was deleted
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
  // HEADER DETAILS
  // ======================================

  const booking = chat?.booking;
  const serviceName = booking?.service || "Repair Service";
  const participants = chat?.participants || [];

  const otherParticipant = participants.find((participant) => {
    const participantId =
      typeof participant === "object" ? participant?._id : participant;

    return String(participantId) !== String(currentUserId);
  });

  const participantName =
    typeof otherParticipant === "object"
      ? otherParticipant?.name || "FixNear Member"
      : "FixNear Member";

  const participantPhoto =
    typeof otherParticipant === "object"
      ? otherParticipant?.profilePhoto || null
      : null;

  const participantInitial = participantName.charAt(0).toUpperCase();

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
    <div className="min-h-screen bg-[#f4f3f8] p-2 sm:p-5 lg:p-7">
      {/* MAIN CHAT CONTAINER */}

      <div className="mx-auto flex h-[calc(100dvh-16px)] max-w-7xl flex-col overflow-hidden rounded-[24px] border border-white bg-white shadow-[0_20px_80px_rgba(49,46,129,0.10)] sm:h-[calc(100dvh-40px)] sm:rounded-[30px]">
        {/* ================= HEADER ================= */}

        <header className="relative z-10 border-b border-slate-100 bg-white">
          <div className="flex items-center justify-between gap-3 px-3 py-3.5 sm:px-7 sm:py-4">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <ArrowLeft size={20} />
              </button>

              {/* PROFILE */}

              <div className="relative shrink-0">
                <div className="h-[50px] w-[50px] overflow-hidden rounded-full bg-gradient-to-br from-rose-400 to-pink-500 p-[2px] shadow-sm">
                  <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-rose-50">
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
                      <span className="text-lg font-bold text-rose-600">
                        {participantInitial}
                      </span>
                    )}
                  </div>
                </div>

                <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-[2.5px] border-white bg-emerald-500" />
              </div>

              {/* USER DETAILS */}

              <div className="min-w-0">
                <h2 className="truncate text-[15px] font-extrabold tracking-tight text-slate-800 sm:text-lg">
                  {participantName}
                </h2>

                <div className="mt-1 flex items-center gap-1.5">
                  <Wrench size={12} className="shrink-0 text-rose-500" />

                  <p className="truncate text-xs font-medium text-slate-500">
                    {serviceName}
                  </p>

                  <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:block" />

                  <span className="hidden text-[10px] font-semibold text-emerald-600 sm:block">
                    FixNear Chat
                  </span>
                </div>
              </div>
            </div>

            {/* HEADER RIGHT */}

            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2 sm:flex">
                <ShieldCheck size={17} className="text-emerald-600" />

                <span className="text-xs font-bold text-emerald-700">
                  Secure Chat
                </span>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-500 sm:hidden">
                <MessageCircle size={19} />
              </div>
            </div>
          </div>

          <div className="h-[3px] bg-gradient-to-r from-rose-100 via-rose-500 to-purple-200" />
        </header>

        {/* ================= CHAT BODY ================= */}

        <main className="relative flex-1 overflow-y-auto bg-[#f8f8fc] px-3 py-5 sm:px-8 sm:py-7">
          <div className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-rose-200/20 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-purple-200/20 blur-3xl" />

          <div className="relative z-[1] mx-auto max-w-4xl">
            {loading ? (
              <div className="flex min-h-[350px] flex-col items-center justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-lg shadow-rose-100">
                  <Loader2 className="animate-spin text-rose-500" size={29} />
                </div>

                <p className="mt-4 text-sm font-semibold text-slate-500">
                  Loading your conversation...
                </p>
              </div>
            ) : messages?.length === 0 ? (
              <div className="flex min-h-[350px] flex-col items-center justify-center px-4 text-center">
                <div className="relative">
                  <div className="flex h-24 w-24 items-center justify-center rounded-[32px] bg-gradient-to-br from-rose-100 to-purple-100 text-rose-500 shadow-lg shadow-rose-100/60">
                    <MessageCircle size={42} strokeWidth={1.7} />
                  </div>

                  <span className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-white bg-white text-amber-500 shadow-md">
                    <Sparkles size={18} />
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-extrabold tracking-tight text-slate-800">
                  Start a Conversation
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Have questions about your repair? Start chatting and share
                  images with the other participant.
                </p>

                <div className="mt-6 flex items-center gap-2 rounded-full border border-rose-100 bg-white px-4 py-2.5 shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-xs font-semibold text-slate-600">
                    Your conversation starts here
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {messages.map((msg, index) => {
                  const senderId =
                    typeof msg.sender === "object"
                      ? msg.sender?._id
                      : msg.sender;

                  const isOwnMessage =
                    currentUserId && String(senderId) === String(currentUserId);

                  const isDeleted = msg.isDeletedForEveryone;

                  const hasImage = Boolean(msg.image) && !isDeleted;

                  const repliedMessage =
                    typeof msg.replyTo === "object" ? msg.replyTo : null;

                  const showDate =
                    index === 0 ||
                    formatDate(messages[index - 1]?.createdAt) !==
                      formatDate(msg.createdAt);

                  return (
                    <React.Fragment key={msg._id || index}>
                      {/* DATE */}

                      {showDate && (
                        <div className="flex items-center gap-3 py-3">
                          <div className="h-px flex-1 bg-slate-200" />

                          <span className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 shadow-sm">
                            {formatDate(msg.createdAt)}
                          </span>

                          <div className="h-px flex-1 bg-slate-200" />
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
                        className={`flex rounded-2xl transition-all duration-300 ${
                          isOwnMessage ? "justify-end" : "justify-start"
                        }`}
                      >
                        {/* MESSAGE BUBBLE */}

                        <div
                          className={`group relative max-w-[90%] sm:max-w-[68%] ${
                            isDeleted
                              ? "rounded-2xl border border-slate-200 bg-slate-100"
                              : hasImage
                                ? "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_25px_rgba(15,23,42,0.06)]"
                                : isOwnMessage
                                  ? "rounded-2xl rounded-br-[5px] bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-[0_6px_22px_rgba(225,29,72,0.16)]"
                                  : "rounded-2xl rounded-bl-[5px] border border-slate-100 bg-white text-slate-800 shadow-[0_6px_22px_rgba(15,23,42,0.05)]"
                          }`}
                        >
                          {/* SENDER */}

                          {!isOwnMessage && !isDeleted && (
                            <p className="px-4 pt-3 text-[11px] font-extrabold tracking-wide text-rose-500">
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
                              className={`mx-2 mt-2 block w-[calc(100%-16px)] rounded-xl border-l-[3px] px-3 py-2.5 text-left transition ${
                                isOwnMessage
                                  ? "border-rose-200 bg-white/15 hover:bg-white/25"
                                  : "border-rose-400 bg-rose-50 hover:bg-rose-100"
                              }`}
                            >
                              <div className="flex items-center gap-1.5">
                                <Reply
                                  size={11}
                                  className={
                                    isOwnMessage
                                      ? "text-rose-100"
                                      : "text-rose-500"
                                  }
                                />

                                <p
                                  className={`text-[10px] font-extrabold ${
                                    isOwnMessage
                                      ? "text-rose-100"
                                      : "text-rose-600"
                                  }`}
                                >
                                  {repliedMessage.sender?.name || "Participant"}
                                </p>
                              </div>

                              <p
                                className={`mt-1 line-clamp-2 text-xs ${
                                  isOwnMessage
                                    ? "text-white/90"
                                    : "text-slate-600"
                                }`}
                              >
                                {getMessagePreview(repliedMessage)}
                              </p>
                            </button>
                          )}

                          {/* DELETED MESSAGE */}

                          {isDeleted ? (
                            <div className="flex items-center gap-2 px-4 py-3.5">
                              <Trash2 size={14} className="text-slate-400" />

                              <p className="text-xs italic text-slate-400">
                                This message was deleted
                              </p>
                            </div>
                          ) : (
                            <>
                              {/* IMAGE */}

                              {msg.image && (
                                <a
                                  href={msg.image}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="block p-2"
                                >
                                  <img
                                    src={msg.image}
                                    alt="Chat attachment"
                                    className="max-h-80 w-full rounded-xl bg-slate-50 object-contain"
                                    onError={(e) => {
                                      e.currentTarget.style.display = "none";
                                    }}
                                  />
                                </a>
                              )}

                              {/* TEXT */}

                              {msg.message && (
                                <p
                                  className={`whitespace-pre-wrap break-words px-4 text-[13px] leading-6 sm:text-sm ${
                                    hasImage
                                      ? "pb-1 pt-1 text-slate-700"
                                      : "py-3.5"
                                  }`}
                                >
                                  {msg.message}
                                </p>
                              )}
                            </>
                          )}

                          {/* TIME + READ RECEIPT */}

                          <div
                            className={`flex items-center justify-end gap-1.5 px-4 pb-3 pt-1 text-[10px] font-medium ${
                              isDeleted || hasImage
                                ? "text-slate-400"
                                : isOwnMessage
                                  ? "text-rose-100"
                                  : "text-slate-400"
                            }`}
                          >
                            <span>{formatTime(msg.createdAt)}</span>

                            {isOwnMessage &&
                              !isDeleted &&
                              (msg.isRead ? (
                                <CheckCheck
                                  size={15}
                                  className="text-sky-300"
                                  strokeWidth={2.5}
                                />
                              ) : (
                                <Check
                                  size={14}
                                  className="text-rose-100"
                                  strokeWidth={2.5}
                                />
                              ))}
                          </div>
                        </div>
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
          <div className="border-t border-slate-100 bg-white px-4 py-3 sm:px-7">
            <div className="mx-auto flex max-w-4xl items-center gap-3">
              <div className="relative shrink-0">
                <img
                  src={imagePreview}
                  alt="Selected image"
                  className="h-[68px] w-[68px] rounded-2xl border border-slate-200 bg-slate-50 object-cover"
                />

                <button
                  type="button"
                  onClick={removeSelectedImage}
                  className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-white shadow-md transition hover:bg-red-500"
                >
                  <X size={13} />
                </button>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-700">
                  Image attached
                </p>

                <p className="mt-0.5 truncate text-xs text-slate-400">
                  {selectedImage?.name || "Ready to send"}
                </p>
              </div>

              <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-600">
                Ready
              </span>
            </div>
          </div>
        )}

        {/* ================= REPLY PREVIEW ================= */}

        {replyingTo && (
          <div className="border-t border-rose-100 bg-gradient-to-r from-rose-50 to-purple-50 px-4 py-3 sm:px-7">
            <div className="mx-auto flex max-w-4xl items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-rose-500 shadow-sm">
                <CornerUpLeft size={19} />
              </div>

              <div className="min-w-0 flex-1 border-l-[3px] border-rose-400 pl-3">
                <p className="text-xs font-extrabold text-rose-600">
                  Replying to {replyingTo.sender?.name || "message"}
                </p>

                <p className="mt-0.5 truncate text-xs text-slate-600">
                  {getMessagePreview(replyingTo)}
                </p>
              </div>

              <button
                type="button"
                onClick={cancelReply}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-white hover:text-rose-600"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}

        {/* ================= COMPOSER ================= */}

        <footer className="border-t border-slate-100 bg-white px-3 py-3.5 sm:px-7 sm:py-4">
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
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500 active:scale-95"
                title="Attach image"
              >
                <Paperclip size={20} />
              </button>

              {/* INPUT */}

              <div className="flex min-h-12 flex-1 items-center rounded-2xl border border-slate-200 bg-[#f7f7fa] px-4 transition-all focus-within:border-rose-300 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(244,63,94,0.07)]">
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
                  className="max-h-28 min-h-11 w-full resize-none bg-transparent py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>

              {/* SEND */}

              <button
                type="submit"
                disabled={actionLoading || (!message.trim() && !selectedImage)}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-[0_6px_18px_rgba(225,29,72,0.25)] transition-all hover:-translate-y-0.5 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
                title="Send message"
              >
                {actionLoading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Send size={19} />
                )}
              </button>
            </div>

            <div className="mt-2.5 flex items-center justify-between px-1">
              <p className="text-[10px] font-medium text-slate-400">
                Enter to send · Shift + Enter for new line
              </p>

              <p className="hidden items-center gap-1.5 text-[10px] text-slate-400 sm:flex">
                <ImagePlus size={12} />
                JPG, PNG, WEBP · 2 MB max
              </p>
            </div>
          </form>
        </footer>
      </div>

      {/* ================= CONTEXT MENU ================= */}

      {contextMenu && (
        <div
          className="fixed inset-0 z-[100]"
          onClick={() => setContextMenu(null)}
        >
          <div
            className="fixed min-w-[195px] overflow-hidden rounded-2xl border border-slate-100 bg-white p-1.5 shadow-[0_15px_50px_rgba(15,23,42,0.18)]"
            style={{
              left: contextMenu.x,
              top: contextMenu.y,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => handleReply(contextMenu.message)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-700 transition hover:bg-rose-50 hover:text-rose-600"
            >
              <Reply size={17} />
              Reply
            </button>

            <div className="my-1 h-px bg-slate-100" />

            <button
              type="button"
              onClick={() => handleDeleteMessage(contextMenu.message, "me")}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-700 transition hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 size={17} />
              Delete for Me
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
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <Trash2 size={17} />
                Delete for Everyone
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================= CUSTOM DELETE POPUP ================= */}

      {deleteDialog && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/50 px-4 py-5 backdrop-blur-sm">
          <div
            className="w-full max-w-[420px] overflow-hidden rounded-[28px] border border-white/70 bg-white shadow-[0_25px_90px_rgba(15,23,42,0.25)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
          >
            {/* POPUP HEADER */}

            <div className="relative flex flex-col items-center px-6 pb-5 pt-7 text-center">
              <button
                type="button"
                onClick={() => setDeleteDialog(null)}
                disabled={actionLoading}
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 disabled:opacity-50"
              >
                <X size={17} />
              </button>

              <div className="flex h-[68px] w-[68px] items-center justify-center rounded-[23px] bg-gradient-to-br from-red-100 to-rose-50 text-red-500 shadow-inner">
                <AlertTriangle size={31} strokeWidth={1.8} />
              </div>

              <h3
                id="delete-dialog-title"
                className="mt-5 text-xl font-extrabold tracking-tight text-slate-800"
              >
                {deleteDialog.scope === "everyone"
                  ? "Delete for everyone?"
                  : "Delete this message?"}
              </h3>

              <p className="mt-2 max-w-[310px] text-sm leading-6 text-slate-500">
                {deleteDialog.scope === "everyone"
                  ? "This message will be removed from the conversation for both participants."
                  : "This message will only disappear from your conversation. The other participant can still see it."}
              </p>
            </div>

            {/* MESSAGE PREVIEW */}

            <div className="mx-5 mb-5 rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-rose-500 shadow-sm">
                  {deleteDialog.message.image ? (
                    <ImageIcon size={14} />
                  ) : (
                    <MessageCircle size={14} />
                  )}
                </div>

                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Message preview
                </p>
              </div>

              <p className="line-clamp-3 break-words text-sm font-medium text-slate-700">
                {getMessagePreview(deleteDialog.message)}
              </p>

              {deleteDialog.message.image && (
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                  <ImageIcon size={13} />
                  Image attachment
                </div>
              )}
            </div>

            {/* INFO */}

            <div className="mx-5 mb-5 flex items-start gap-2.5 rounded-xl bg-amber-50 px-3.5 py-3">
              <ShieldCheck
                size={17}
                className="mt-0.5 shrink-0 text-amber-600"
              />

              <p className="text-[11px] leading-5 text-amber-800">
                {deleteDialog.scope === "everyone"
                  ? "Deleting an image for everyone will also request its removal from Cloudinary through your backend."
                  : "Delete for Me does not delete the original image from Cloudinary."}
              </p>
            </div>

            {/* ACTION BUTTONS */}

            <div className="flex gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4">
              <button
                type="button"
                onClick={() => setDeleteDialog(null)}
                disabled={actionLoading}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteMessage}
                disabled={actionLoading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-red-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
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
  );
};
