import express from "express";

import { isAuthorized } from "../../middleware/isAuthorized.js";
import upload from "../../middleware/upload.js";

import {
  getMyChats,
  getChatByBooking,
  getMessages,
  markMessagesAsRead,
  sendMessage,
  deleteMessageForMe,
  deleteMessageForEveryone,
} from "../Controller/ChatController.js";

const ChatRouter = express.Router();

ChatRouter.get("/all-chats", isAuthorized, getMyChats);

ChatRouter.get("/booking/:bookingId", isAuthorized, getChatByBooking);

ChatRouter.get("/messages/:chatId", isAuthorized, getMessages);

// MARK MESSAGES AS READ
ChatRouter.patch("/messages/:chatId/read", isAuthorized, markMessagesAsRead);

ChatRouter.post(
  "/send-message/:chatId",
  isAuthorized,
  upload.single("image"),
  sendMessage,
);

ChatRouter.delete("/messages/:messageId/me", isAuthorized, deleteMessageForMe);

ChatRouter.delete(
  "/messages/:messageId/everyone",
  isAuthorized,
  deleteMessageForEveryone,
);

export default ChatRouter;
