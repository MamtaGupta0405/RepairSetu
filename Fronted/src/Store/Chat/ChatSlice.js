import { createSlice } from "@reduxjs/toolkit";

import {
  getMyChatsThunk,
  getChatByBookingThunk,
  getMessagesThunk,
  markMessagesAsReadThunk,
  sendMessageThunk,
  deleteMessageForMeThunk,
  deleteMessageForEveryoneThunk,
} from "./ChatApi";

const initialState = {
  chats: [],
  chat: null,
  messages: [],

  loading: false,
  actionLoading: false,

  error: null,
  success: null,
};

const ChatSlice = createSlice({
  name: "chat",
  initialState,

  reducers: {
    clearChatError: (state) => {
      state.error = null;
    },

    clearChatSuccess: (state) => {
      state.success = null;
    },

    clearChatMessages: (state) => {
      state.messages = [];
    },

    clearChatState: () => initialState,

    // ADD NEW MESSAGE
    addNewMessage: (state, action) => {
      const incomingMessage = action.payload;

      if (!incomingMessage?._id) return;

      const alreadyExists = state.messages.some(
        (msg) => msg._id === incomingMessage._id,
      );

      if (!alreadyExists) {
        state.messages.push(incomingMessage);
      }
    },

    // UPDATE READ RECEIPTS FROM SOCKET
    applyMessagesSeen: (state, action) => {
      const { messageIds, readAt, chatId } = action.payload || {};

      if (!Array.isArray(messageIds)) return;

      const readIds = new Set(messageIds.map(String));

      state.messages.forEach((msg) => {
        if (readIds.has(String(msg._id))) {
          msg.isRead = true;
          msg.readAt = readAt || new Date().toISOString();
        }
      });

      const chat = state.chats.find(
        (item) => String(item._id) === String(chatId),
      );

      if (chat) {
        chat.unreadCount = 0;
      }
    },

    // APPLY MESSAGE DELETION FROM SOCKET
    applyMessageDeleted: (state, action) => {
      const { messageId, scope, isCurrentUser, deletedAt } = action.payload;

      if (!messageId) return;

      if (scope === "me") {
        if (isCurrentUser) {
          state.messages = state.messages.filter(
            (msg) => msg._id !== messageId,
          );
        }

        return;
      }

      if (scope === "everyone") {
        const message = state.messages.find((msg) => msg._id === messageId);

        if (message) {
          message.isDeletedForEveryone = true;
          message.message = "";
          message.image = null;
          message.imagePublicId = null;
          message.deletedAt = deletedAt || new Date().toISOString();
        }
      }
    },
  },

  extraReducers: (builder) => {
    // GET ALL CHATS
    builder
      .addCase(getMyChatsThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMyChatsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.chats = action.payload.chats || [];
      })
      .addCase(getMyChatsThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to fetch chats";
      });

    // GET CHAT BY BOOKING
    builder
      .addCase(getChatByBookingThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.chat = null;
      })
      .addCase(getChatByBookingThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.chat = action.payload.chat || null;
      })
      .addCase(getChatByBookingThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to fetch chat";
      });

    // GET MESSAGES
    builder
      .addCase(getMessagesThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMessagesThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload.messages || [];
      })
      .addCase(getMessagesThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to fetch messages";
      });

    // MARK MESSAGES AS READ
    builder.addCase(markMessagesAsReadThunk.fulfilled, (state, action) => {
      const { messageIds, readAt, chatId } = action.payload || {};

      if (Array.isArray(messageIds)) {
        const readIds = new Set(messageIds.map(String));

        state.messages.forEach((msg) => {
          if (readIds.has(String(msg._id))) {
            msg.isRead = true;
            msg.readAt = readAt || new Date().toISOString();
          }
        });
      }

      const chat = state.chats.find(
        (item) => String(item._id) === String(chatId),
      );

      if (chat) {
        chat.unreadCount = 0;
      }
    });

    // SEND MESSAGE
    builder
      .addCase(sendMessageThunk.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(sendMessageThunk.fulfilled, (state, action) => {
        state.actionLoading = false;

        const newMessage = action.payload.newMessage;

        if (newMessage?._id) {
          const alreadyExists = state.messages.some(
            (msg) => msg._id === newMessage._id,
          );

          if (!alreadyExists) {
            state.messages.push(newMessage);
          }
        }

        state.success = action.payload.message || "Message sent successfully";
      })
      .addCase(sendMessageThunk.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message || "Failed to send message";
      });

    // DELETE MESSAGE FOR ME
    builder
      .addCase(deleteMessageForMeThunk.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(deleteMessageForMeThunk.fulfilled, (state, action) => {
        state.actionLoading = false;

        const messageId = action.payload.messageId;

        state.messages = state.messages.filter((msg) => msg._id !== messageId);

        state.success = action.payload.message || "Message deleted for you";
      })
      .addCase(deleteMessageForMeThunk.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message || "Failed to delete message";
      });

    // DELETE MESSAGE FOR EVERYONE
    builder
      .addCase(deleteMessageForEveryoneThunk.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(deleteMessageForEveryoneThunk.fulfilled, (state, action) => {
        state.actionLoading = false;

        const messageId = action.payload.messageId;

        const message = state.messages.find((msg) => msg._id === messageId);

        if (message) {
          message.isDeletedForEveryone = true;
          message.message = "";
          message.image = null;
          message.imagePublicId = null;
          message.deletedAt =
            action.payload.deletedAt || new Date().toISOString();
        }

        state.success =
          action.payload.message || "Message deleted for everyone";
      })
      .addCase(deleteMessageForEveryoneThunk.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message || "Failed to delete message";
      });
  },
});

export const {
  clearChatError,
  clearChatSuccess,
  clearChatMessages,
  clearChatState,
  addNewMessage,
  applyMessagesSeen,
  applyMessageDeleted,
} = ChatSlice.actions;

const chatReducer = ChatSlice.reducer;

export default chatReducer;
