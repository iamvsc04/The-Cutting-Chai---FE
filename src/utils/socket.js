// src/utils/socket.js
import { io } from "socket.io-client";

let socket = null;

export const connectSocket = ({ apiUrl, token, branchCode, role }) => {
  if (socket && socket.connected) return socket;

  const url = (
    import.meta.env.VITE_SOCKET_URL ||
    apiUrl ||
    "http://localhost:5000"
  ).replace(/\/api\/?$/, "");

  socket = io(url, {
    transports: ["websocket"],
    auth: {
      token,
    },
    query: {
      branchCode: branchCode || "",
      role: role || "",
    },
    autoConnect: true,
  });

  return socket;
};

export const getSocket = () => socket;
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
