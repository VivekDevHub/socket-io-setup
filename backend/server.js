import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

const ROOM = "group-chat";

/*
|--------------------------------------------------------------------------
| SOCKET CONNECTION
|--------------------------------------------------------------------------
*/

io.on("connection", (socket) => {
  console.log(`✅ User Connected: ${socket.id}`);

  /*
  |--------------------------------------------------------------------------
  | JOIN ROOM
  |--------------------------------------------------------------------------
  */

  socket.on("joinRoom", (userName) => {
    socket.userName = userName;

    socket.join(ROOM);

    console.log(`${userName} joined room`);

    // Welcome message to current user
    socket.emit("roomNotice", `Welcome ${userName}`);

    // Notify everyone except current user
    socket.to(ROOM).emit(
      "roomNotice",
      `${userName} joined the chat`
    );

    // Online users count
    const room = io.sockets.adapter.rooms.get(ROOM);

    io.to(ROOM).emit(
      "onlineUsers",
      room ? room.size : 0
    );
  });

  /*
  |--------------------------------------------------------------------------
  | GROUP CHAT MESSAGE
  |--------------------------------------------------------------------------
  */

 socket.on("chatMessage", (message) => {
  socket.to(ROOM).emit("chatMessage", message);
});

  /*
  |--------------------------------------------------------------------------
  | PRIVATE ROOM MESSAGE
  |--------------------------------------------------------------------------
  */

  socket.on(
    "sendRoomMessage",
    ({ roomId, message }) => {
      io.to(roomId).emit("receiveRoomMessage", {
        sender: socket.userName,
        message,
      });
    }
  );

  /*
  |--------------------------------------------------------------------------
  | JOIN CUSTOM ROOM
  |--------------------------------------------------------------------------
  */

  socket.on("joinCustomRoom", (roomId) => {
    socket.join(roomId);

    socket.emit(
      "roomNotice",
      `Joined Room: ${roomId}`
    );
  });

  /*
  |--------------------------------------------------------------------------
  | LEAVE CUSTOM ROOM
  |--------------------------------------------------------------------------
  */

  socket.on("leaveCustomRoom", (roomId) => {
    socket.leave(roomId);

    socket.emit(
      "roomNotice",
      `Left Room: ${roomId}`
    );
  });

  /*
  |--------------------------------------------------------------------------
  | TYPING
  |--------------------------------------------------------------------------
  */

  socket.on("typing", () => {
    socket.to(ROOM).emit("typing", socket.userName);
  });

  /*
  |--------------------------------------------------------------------------
  | STOP TYPING
  |--------------------------------------------------------------------------
  */

  socket.on("stopTyping", () => {
    socket.to(ROOM).emit(
      "stopTyping",
      socket.userName
    );
  });

  /*
  |--------------------------------------------------------------------------
  | USER DISCONNECT
  |--------------------------------------------------------------------------
  */

  socket.on("disconnect", () => {
    console.log(
      `User Disconnected: ${socket.id}`
    );

    if (socket.userName) {
      socket.to(ROOM).emit(
        "roomNotice",
        `${socket.userName} left the chat`
      );
    }

    const room = io.sockets.adapter.rooms.get(ROOM);

    io.to(ROOM).emit(
      "onlineUsers",
      room ? room.size : 0
    );
  });
});

/*
|--------------------------------------------------------------------------
| EXPRESS ROUTE
|--------------------------------------------------------------------------
*/

app.get("/", (req, res) => {
  res.send("Socket.IO Server Running 🚀");
});

/*
|--------------------------------------------------------------------------
| START SERVER
|--------------------------------------------------------------------------
*/

const PORT = 3000;

server.listen(PORT, () => {
  console.log(
    `Server running at http://localhost:${PORT}`
  );
});