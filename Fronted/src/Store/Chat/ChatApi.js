import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../axiosInstance";

// GET ALL CHATS
export const getMyChatsThunk = createAsyncThunk(
  "chat/getMyChats",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/all-chats");
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);

// GET CHAT BY BOOKING ID
export const getChatByBookingThunk = createAsyncThunk(
  "chat/getChatByBooking",
  async (bookingId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/booking/${bookingId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);

// GET CHAT MESSAGES
export const getMessagesThunk = createAsyncThunk(
  "chat/getMessages",
  async (chatId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/messages/${chatId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);

// MARK RECEIVED MESSAGES AS READ
export const markMessagesAsReadThunk = createAsyncThunk(
  "chat/markMessagesAsRead",
  async (chatId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(`/messages/${chatId}/read`);
      return {
        ...response.data,
        chatId,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);

// SEND TEXT MESSAGE OR IMAGE WITH REPLY
export const sendMessageThunk = createAsyncThunk(
  "chat/sendMessage",
  async ({ chatId, message, image, replyTo }, { rejectWithValue }) => {
    try {
      const formData = new FormData();

      if (message?.trim()) {
        formData.append("message", message.trim());
      }

      if (image) {
        formData.append("image", image);
      }

      if (replyTo) {
        formData.append("replyTo", replyTo);
      }

      const response = await axiosInstance.post(
        `/send-message/${chatId}`,
        formData,
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);

// DELETE MESSAGE FOR ME
export const deleteMessageForMeThunk = createAsyncThunk(
  "chat/deleteMessageForMe",
  async (messageId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.delete(`/messages/${messageId}/me`);

      return {
        ...response.data,
        messageId,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);

// DELETE MESSAGE FOR EVERYONE
export const deleteMessageForEveryoneThunk = createAsyncThunk(
  "chat/deleteMessageForEveryone",
  async (messageId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.delete(
        `/messages/${messageId}/everyone`,
      );

      return {
        ...response.data,
        messageId,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);
