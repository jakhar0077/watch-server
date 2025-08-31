import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

io.on("connection", (socket) => {
  socket.on("join", ({ roomId, name }) => {
    socket.join(roomId);
    socket.to(roomId).emit("system", `${name} joined`);
  });

  socket.on("signal", ({ roomId, to, data }) => {
    if (to) io.to(to).emit("signal", { from: socket.id, data });
    else socket.to(roomId).emit("signal", { from: socket.id, data });
  });

  socket.on("chat", ({ roomId, msg, name }) => {
    io.to(roomId).emit("chat", { id: socket.id, name, msg, ts: Date.now() });
  });

  socket.on("sync", ({ roomId, payload }) => {
    socket.to(roomId).emit("sync", payload);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`✅ Signaling server running on :${PORT}`));
