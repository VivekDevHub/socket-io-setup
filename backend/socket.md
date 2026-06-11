# Socket.IO Backend Guide (Beginner Friendly)

## What is Socket.IO?

Socket.IO is a library that enables **real-time communication** between the client and server.

Examples:

* Chat Applications
* Live Notifications
* Live Tracking
* Online User Status
* Multiplayer Games
* Video/Audio Calling Signaling

---

# Installation

```bash
npm install express socket.io
```

---

# Server Setup

```js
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
```

---

# Why http.createServer(app)?

Socket.IO works on top of an HTTP server.

```js
const server = http.createServer(app);
```

This allows:

* Express Routes
* Socket Connections

to run on the same server.

---

# Connection Event

Runs whenever a new user connects.

```js
io.on("connection", (socket) => {
  console.log("User Connected:", socket.id);
});
```

### Output

```bash
User Connected: qwerty123
```

---

# socket.id

Every connected user gets a unique ID.

```js
console.log(socket.id);
```

Example:

```bash
abc123xyz
```

---

# Sending Events

Server → Client

```js
socket.emit("welcome", "Hello User");
```

Client:

```js
socket.on("welcome", (data) => {
  console.log(data);
});
```

Output:

```bash
Hello User
```

---

# Receiving Events

Client → Server

Client:

```js
socket.emit("chatMessage", "Hello Server");
```

Server:

```js
socket.on("chatMessage", (msg) => {
  console.log(msg);
});
```

Output:

```bash
Hello Server
```

---

# Broadcast Message

Send to everyone except sender.

```js
socket.broadcast.emit(
  "notification",
  "New User Joined"
);
```

---

# Send To All Users

```js
io.emit(
  "notification",
  "Message for everyone"
);
```

All connected users receive the event.

---

# Rooms

Rooms allow grouping users together.

Examples:

* Group Chat
* Team Chat
* Private Channels

---

# Join Room

```js
socket.join("group-chat");
```

---

# Leave Room

```js
socket.leave("group-chat");
```

---

# Send Message To Room

```js
io.to("group-chat").emit(
  "message",
  "Hello Room"
);
```

Everyone in the room receives the message.

---

# Send To Room Except Sender

```js
socket.to("group-chat").emit(
  "message",
  "Hello Everyone"
);
```

Everyone except current user receives it.

---

# Typing Indicator

Server:

```js
socket.on("typing", () => {
  socket.broadcast.emit("typing");
});
```

Client:

```js
socket.emit("typing");
```

Receive:

```js
socket.on("typing", () => {
  console.log("User is typing...");
});
```

---

# Stop Typing

Server:

```js
socket.on("stopTyping", () => {
  socket.broadcast.emit("stopTyping");
});
```

Client:

```js
socket.emit("stopTyping");
```

---

# Online Users Count

```js
io.engine.clientsCount
```

Example:

```js
io.emit(
  "onlineUsers",
  io.engine.clientsCount
);
```

Output:

```bash
5
```

---

# Disconnect Event

Triggered when a user leaves.

```js
socket.on("disconnect", () => {
  console.log("User Disconnected");
});
```

---

# Common Methods

| Method                  | Description                    |
| ----------------------- | ------------------------------ |
| socket.emit()           | Send to current user           |
| io.emit()               | Send to all users              |
| socket.broadcast.emit() | Send to everyone except sender |
| socket.join(room)       | Join room                      |
| socket.leave(room)      | Leave room                     |
| io.to(room).emit()      | Send to room                   |
| socket.to(room).emit()  | Send to room except sender     |
| socket.id               | Unique user id                 |
| disconnect              | User disconnected              |

---

# Event Flow

## Client → Server

```js
socket.emit("chatMessage", "Hello");
```

```js
socket.on("chatMessage", (msg) => {
  console.log(msg);
});
```

---

## Server → Client

```js
socket.emit(
  "newMessage",
  "Hello Client"
);
```

```js
socket.on("newMessage", (msg) => {
  console.log(msg);
});
```

---

# Real World Use Cases

### Chat App

```js
socket.join(roomId);

io.to(roomId).emit(
  "chatMessage",
  message
);
```

### Notifications

```js
io.emit(
  "newNotification",
  notification
);
```

### Online Status

```js
io.emit(
  "onlineUsers",
  io.engine.clientsCount
);
```

### Live Location Tracking

```js
socket.on("location", (coords) => {
  io.emit("location", coords);
});
```

---

# Socket.IO Cheat Sheet

```text
socket.emit()              => Current User
io.emit()                  => All Users
socket.broadcast.emit()    => Everyone Except Sender

socket.join(room)          => Join Room
socket.leave(room)         => Leave Room

io.to(room).emit()         => Send To Room
socket.to(room).emit()     => Send To Room Except Sender

socket.id                  => User Unique ID

connection                 => User Connected
disconnect                 => User Disconnected
```

---

# Interview Questions

### Why use Socket.IO?

To build real-time applications.

### Why use http.createServer(app)?

Socket.IO needs access to the underlying HTTP server for WebSocket upgrades.

### Difference between io.emit() and socket.emit()?

```js
io.emit()
```

All users receive the event.

```js
socket.emit()
```

Only current user receives the event.

### Difference between io.to(room).emit() and socket.to(room).emit()?

```js
io.to(room).emit()
```

Everyone in room including sender.

```js
socket.to(room).emit()
```

Everyone in room except sender.

### What is socket.id?

Unique identifier assigned to each connected user.


