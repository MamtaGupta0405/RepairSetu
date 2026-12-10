import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import ChatModel from "../Chat/Model/ChatModel.js";

let ioInstance = null;

// Read token from HTTP-only cookie
const getTokenFromCookie = (cookieHeader = "") => {
  const tokenCookie = cookieHeader
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith("token="));

  if (!tokenCookie) return null;

  return decodeURIComponent(tokenCookie.substring("token=".length));
};

export const initializeSocket = (io) => {
  ioInstance = io;

  // Authenticate socket using existing JWT cookie
  io.use((socket, next) => {
    try {
      const token = getTokenFromCookie(socket.handshake.headers.cookie || "");

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (!decoded.userId) {
        return next(new Error("Invalid authentication"));
      }

      socket.userId = decoded.userId;

      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    console.log("Socket Connected:", socket.id);

    // Automatically join personal user room
    socket.join(`user:${socket.userId}`);

    // JOIN CHAT ROOM
    socket.on("join-chat", async (chatId, callback) => {
      try {
        if (!mongoose.Types.ObjectId.isValid(chatId)) {
          return callback?.({
            success: false,
            message: "Invalid chat ID",
          });
        }

        const chat = await ChatModel.findOne({
          _id: chatId,
          participants: socket.userId,
        }).select("_id");

        if (!chat) {
          return callback?.({
            success: false,
            message: "Chat not found or access denied",
          });
        }

        await socket.join(`chat:${chat._id}`);

        callback?.({
          success: true,
          message: "Joined chat successfully",
        });
      } catch (error) {
        console.error("Join Chat Socket Error:", error);

        callback?.({
          success: false,
          message: "Unable to join chat",
        });
      }
    });

    // LEAVE CHAT ROOM
    socket.on("leave-chat", (chatId) => {
      if (mongoose.Types.ObjectId.isValid(chatId)) {
        socket.leave(`chat:${chatId}`);
      }
    });

    socket.on("disconnect", () => {
      console.log("Socket Disconnected:", socket.id);
    });
  });
};

// Used by ChatController
export const getIO = () => {
  if (!ioInstance) {
    throw new Error("Socket.IO has not been initialized");
  }

  return ioInstance;
};
