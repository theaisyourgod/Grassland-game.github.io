import { io } from "https://cdn.socket.io/4.7.2/socket.io.esm.min.js";

export const socket = io("http://localhost:3001");

socket.on("connect", () => {
  console.log("Connected to server with id:", socket.id);
});
