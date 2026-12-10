import mongoose from "mongoose";

import ChatModel from "../Model/ChatModel.js";
import MessageModel from "../Model/MessageModel.js";
import BookingModel from "../../Booking/Model/BookingModel.js";
import cloudinary from "../../configs/cloudinary.js";
import { getIO } from "../../configs/socket.js";

// ======================================
// UPLOAD IMAGE TO CLOUDINARY
// ======================================

const uploadChatImage = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "FixNear/chat-images",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      },
    );

    stream.end(buffer);
  });
};

// ======================================
// POPULATE MESSAGE
// ======================================

const populateMessage = (messageId) => {
  return MessageModel.findById(messageId)
    .populate("sender", "name profilePhoto role")
    .populate({
      path: "replyTo",
      populate: {
        path: "sender",
        select: "name profilePhoto role",
      },
    });
};

// ======================================
// UPDATE CHAT LAST MESSAGE
// ======================================

const updateChatLastMessage = async (chat) => {
  const latestMessage = await MessageModel.findOne({
    chat: chat._id,
    isDeletedForEveryone: false,
  }).sort({ createdAt: -1 });

  if (!latestMessage) {
    chat.lastMessage = "";
    chat.lastMessageAt = null;
  } else {
    chat.lastMessage =
      latestMessage.message || (latestMessage.image ? "Image" : "");

    chat.lastMessageAt = latestMessage.createdAt;
  }

  await chat.save();
};

// ======================================
// GET ALL MY CHATS
// ======================================

export const getMyChats = async (req, res) => {
  try {
    const userId = req.id;

    const chats = await ChatModel.find({
      participants: userId,
    })
      .populate({
        path: "booking",
        select: "service status user mechanic createdAt",
      })
      .populate({
        path: "participants",
        select: "name email profilePhoto role",
      })
      .sort({ lastMessageAt: -1, updatedAt: -1 });

    // Calculate unread messages separately for every chat
    const chatsWithUnreadCount = await Promise.all(
      chats.map(async (chat) => {
        const unreadCount = await MessageModel.countDocuments({
          chat: chat._id,
          sender: { $ne: userId },
          isRead: false,
          isDeletedForEveryone: false,
          deletedFor: { $ne: userId },
        });

        return {
          ...chat.toObject(),
          unreadCount,
        };
      }),
    );

    return res.status(200).json({
      success: true,
      message: "Chats fetched successfully",
      chats: chatsWithUnreadCount,
    });
  } catch (error) {
    console.error("Get My Chats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch chats",
    });
  }
};

// ======================================
// GET CHAT BY BOOKING ID
// ======================================

export const getChatByBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.id;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const chat = await ChatModel.findOne({
      booking: bookingId,
      participants: userId,
    })
      .populate({
        path: "booking",
        select: "service status user mechanic createdAt",
      })
      .populate({
        path: "participants",
        select: "name email profilePhoto role",
      });

    if (!chat || !chat.booking) {
      return res.status(404).json({
        success: false,
        message: "Chat not found or access denied",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking chat fetched successfully",
      chat,
    });
  } catch (error) {
    console.error("Get Chat By Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch booking chat",
    });
  }
};

// ======================================
// GET CHAT MESSAGES
// ======================================

export const getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.id;

    if (!mongoose.Types.ObjectId.isValid(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID",
      });
    }

    const chat = await ChatModel.findOne({
      _id: chatId,
      participants: userId,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found or access denied",
      });
    }

    const messages = await MessageModel.find({
      chat: chat._id,
      deletedFor: { $ne: userId },
    })
      .populate("sender", "name profilePhoto role")
      .populate({
        path: "replyTo",
        populate: {
          path: "sender",
          select: "name profilePhoto role",
        },
      })
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      message: "Messages fetched successfully",
      messages,
    });
  } catch (error) {
    console.error("Get Messages Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
    });
  }
};

// ======================================
// SEND MESSAGE
// ======================================

export const sendMessage = async (req, res) => {
  let uploadedImage = null;
  let messageCreated = false;

  try {
    const { chatId } = req.params;
    const userId = req.id;

    const message =
      typeof req.body?.message === "string" ? req.body.message.trim() : "";

    const replyTo = req.body?.replyTo || null;
    const imageFile = req.file;

    if (!mongoose.Types.ObjectId.isValid(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID",
      });
    }

    if (!message && !imageFile) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message or select an image",
      });
    }

    if (message.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 2000 characters",
      });
    }

    // Verify participant access
    const chat = await ChatModel.findOne({
      _id: chatId,
      participants: userId,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found or access denied",
      });
    }

    const booking = await BookingModel.findById(chat.booking);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    const allowedStatuses = ["pending", "accepted", "in-progress", "completed"];

    if (!allowedStatuses.includes(booking.status)) {
      return res.status(403).json({
        success: false,
        message: "Messaging is disabled for this booking",
      });
    }

    // Validate reply
    if (replyTo) {
      if (!mongoose.Types.ObjectId.isValid(replyTo)) {
        return res.status(400).json({
          success: false,
          message: "Invalid reply message ID",
        });
      }

      const originalMessage = await MessageModel.findOne({
        _id: replyTo,
        chat: chat._id,
        isDeletedForEveryone: false,
      });

      if (!originalMessage) {
        return res.status(404).json({
          success: false,
          message: "Original message not found",
        });
      }
    }

    // Upload image
    if (imageFile) {
      uploadedImage = await uploadChatImage(imageFile.buffer);
    }

    // Create message
    const newMessage = await MessageModel.create({
      chat: chat._id,
      sender: userId,
      message: message || "",
      image: uploadedImage?.secure_url || null,
      imagePublicId: uploadedImage?.public_id || null,
      replyTo: replyTo || null,
    });

    messageCreated = true;

    // Update chat preview
    chat.lastMessage = message || (imageFile ? "Image" : "");
    chat.lastMessageAt = newMessage.createdAt;

    await chat.save();

    // Populate message
    const populatedMessage = await populateMessage(newMessage._id);

    // SOCKET EVENTS
    try {
      const io = getIO();

      // Existing chat message event
      io.to(`chat:${chat._id}`).emit("receive-message", populatedMessage);

      // Find recipient
      const recipientId = chat.participants.find(
        (participantId) => String(participantId) !== String(userId),
      );

      // Send unread update to recipient
      if (recipientId) {
        io.to(`user:${recipientId}`).emit("chat-unread-update", {
          chatId: String(chat._id),
          message: populatedMessage,
        });
      }
    } catch (socketError) {
      console.error("Socket Message Emit Error:", socketError);
    }

    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
      newMessage: populatedMessage,
    });
  } catch (error) {
    // Cleanup uploaded image if message was not saved
    if (uploadedImage?.public_id && !messageCreated) {
      try {
        await cloudinary.uploader.destroy(uploadedImage.public_id, {
          resource_type: "image",
        });
      } catch (deleteError) {
        console.error("Cloudinary Cleanup Error:", deleteError);
      }
    }

    console.error("Send Message Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send message",
    });
  }
};

// ======================================
// DELETE MESSAGE FOR ME
// ======================================

export const deleteMessageForMe = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.id;

    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID",
      });
    }

    const message = await MessageModel.findById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    // Check chat access
    const chat = await ChatModel.findOne({
      _id: message.chat,
      participants: userId,
    });

    if (!chat) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    if (message.isDeletedForEveryone) {
      return res.status(400).json({
        success: false,
        message: "Message is already deleted for everyone",
      });
    }

    // Hide only for current user
    const updatedMessage = await MessageModel.findOneAndUpdate(
      {
        _id: messageId,
        deletedFor: { $ne: userId },
      },
      {
        $addToSet: {
          deletedFor: userId,
        },
      },
      { new: true },
    );

    if (!updatedMessage) {
      return res.status(400).json({
        success: false,
        message: "Message is already deleted for you",
      });
    }

    const deletedAt = new Date();

    // Notify chat room; client hides only for matching userId
    try {
      getIO().to(`chat:${chat._id}`).emit("message-deleted", {
        chatId: chat._id.toString(),
        messageId: message._id.toString(),
        scope: "me",
        userId: userId.toString(),
        deletedAt,
      });
    } catch (socketError) {
      console.error("Delete Message Socket Error:", socketError);
    }

    return res.status(200).json({
      success: true,
      message: "Message deleted for you",
      messageId: message._id,
      scope: "me",
    });
  } catch (error) {
    console.error("Delete Message For Me Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete message",
    });
  }
};

// ======================================
// DELETE MESSAGE FOR EVERYONE
// ======================================

export const deleteMessageForEveryone = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.id;

    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID",
      });
    }

    const message = await MessageModel.findById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    // Check chat access
    const chat = await ChatModel.findOne({
      _id: message.chat,
      participants: userId,
    });

    if (!chat) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // Only sender can delete for everyone
    if (message.sender.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own message for everyone",
      });
    }

    if (message.isDeletedForEveryone) {
      return res.status(400).json({
        success: false,
        message: "Message is already deleted for everyone",
      });
    }

    const imagePublicId = message.imagePublicId;
    const deletedAt = new Date();

    // Soft delete and clear original content
    message.isDeletedForEveryone = true;
    message.deletedAt = deletedAt;
    message.message = "";
    message.image = null;
    message.imagePublicId = null;

    await message.save();

    // Delete image from Cloudinary if it was an image message
    if (imagePublicId) {
      try {
        await cloudinary.uploader.destroy(imagePublicId, {
          resource_type: "image",
        });
      } catch (cloudinaryError) {
        console.error("Delete Chat Image Error:", cloudinaryError);
      }
    }

    // Update chat's latest message
    await updateChatLastMessage(chat);

    // Notify both participants
    try {
      getIO().to(`chat:${chat._id}`).emit("message-deleted", {
        chatId: chat._id.toString(),
        messageId: message._id.toString(),
        scope: "everyone",
        deletedAt,
      });
    } catch (socketError) {
      console.error("Delete Message Socket Error:", socketError);
    }

    return res.status(200).json({
      success: true,
      message: "Message deleted for everyone",
      messageId: message._id,
      scope: "everyone",
      deletedAt,
    });
  } catch (error) {
    console.error("Delete Message For Everyone Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete message",
    });
  }
};

// ======================================
// MARK MESSAGES AS READ
// ======================================

export const markMessagesAsRead = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.id;

    if (!mongoose.Types.ObjectId.isValid(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID",
      });
    }

    // Verify that the current user belongs to this chat
    const chat = await ChatModel.findOne({
      _id: chatId,
      participants: userId,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found or access denied",
      });
    }

    // Find unread messages received by current user
    const unreadMessages = await MessageModel.find({
      chat: chat._id,
      sender: { $ne: userId },
      isRead: false,
      isDeletedForEveryone: false,
      deletedFor: { $ne: userId },
    }).select("_id");

    const messageIds = unreadMessages.map((msg) => msg._id);

    if (messageIds.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No unread messages",
        chatId: chat._id,
        messageIds: [],
        readAt: null,
      });
    }

    const readAt = new Date();

    // Save read status in MongoDB
    await MessageModel.updateMany(
      {
        _id: { $in: messageIds },
        chat: chat._id,
        sender: { $ne: userId },
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt,
        },
      },
    );

    const messageIdStrings = messageIds.map((id) => id.toString());

    // Notify the other participant through Socket.IO
    try {
      getIO().to(`chat:${chat._id}`).emit("messages-seen", {
        chatId: chat._id.toString(),
        readerId: userId.toString(),
        messageIds: messageIdStrings,
        readAt,
      });
    } catch (socketError) {
      console.error("Messages Seen Socket Error:", socketError);
    }

    return res.status(200).json({
      success: true,
      message: "Messages marked as read",
      chatId: chat._id,
      messageIds: messageIdStrings,
      readAt,
    });
  } catch (error) {
    console.error("Mark Messages As Read Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to mark messages as read",
    });
  }
};
