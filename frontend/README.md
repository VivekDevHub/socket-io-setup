# 🚀 Realtime Group Chat Frontend

A realtime group chat application built using:

* React
* Socket.IO Client
* Tailwind CSS
* Vite

---

# Features

✅ Realtime Messaging

✅ Typing Indicator

✅ Join Room Notification

✅ Leave Room Notification

✅ Online Users Count

✅ Auto Scroll To Latest Message

✅ Connection Status

✅ Enter Key To Send Message

✅ Responsive UI

---

# Project Structure

```text
src/
│
├── App.jsx
├── ws.js
├── main.jsx
│
├── assets/
├── components/
│
└── index.css
```

---

# Installation

Install dependencies:

```bash
npm install
```

Install Socket.IO Client:

```bash
npm install socket.io-client
```

Install Tailwind CSS:

```bash
npm install -D tailwindcss @tailwindcss/vite
```

Run Project:

```bash
npm run dev
```

---

# Socket Connection

## ws.js

```js
import { io } from "socket.io-client";

export const connectWS = () =>
  io("http://localhost:3000", {
    transports: ["websocket"],
  });
```

---

# State Management

```js
const [messages, setMessages] = useState([]);
const [roomNotices, setRoomNotices] = useState([]);
const [typers, setTypers] = useState([]);

const [text, setText] = useState("");

const [onlineUsers, setOnlineUsers] = useState(0);
const [connected, setConnected] = useState(false);
```

---

# Socket Events

## Connect

```js
socket.on("connect", () => {
  setConnected(true);
});
```

---

## Disconnect

```js
socket.on("disconnect", () => {
  setConnected(false);
});
```

---

## Chat Message

```js
socket.on("chatMessage", (msg) => {
  setMessages((prev) => [...prev, msg]);
});
```

---

## Room Notice

```js
socket.on("roomNotice", (notice) => {
  setRoomNotices((prev) => [
    ...prev,
    {
      id: crypto.randomUUID(),
      text: notice,
    },
  ]);
});
```

---

## Online Users

```js
socket.on("onlineUsers", (count) => {
  setOnlineUsers(count);
});
```

---

## Typing

```js
socket.on("typing", (userName) => {
  setTypers((prev) => {
    if (!prev.includes(userName)) {
      return [...prev, userName];
    }

    return prev;
  });
});
```

---

## Stop Typing

```js
socket.on("stopTyping", (userName) => {
  setTypers((prev) =>
    prev.filter((item) => item !== userName)
  );
});
```

---

# Join Chat

```js
function handleNameSubmit(e) {
  e.preventDefault();

  const trimmed = inputName.trim();

  if (!trimmed) return;

  socket.current.emit(
    "joinRoom",
    trimmed
  );

  setUserName(trimmed);
  setShowNamePopup(false);
}
```

---

# Send Message

```js
function sendMessage() {
  const trimmed = text.trim();

  if (!trimmed) return;

  const msg = {
    id: crypto.randomUUID(),
    sender: userName,
    text: trimmed,
    ts: Date.now(),
  };

  setMessages((prev) => [...prev, msg]);

  socket.current.emit(
    "chatMessage",
    msg
  );

  socket.current.emit(
    "stopTyping",
    userName
  );

  setText("");
}
```

---

# Typing Indicator

```js
useEffect(() => {
  if (!userName) return;

  if (text.trim()) {
    socket.current.emit(
      "typing",
      userName
    );

    clearTimeout(timer.current);

    timer.current = setTimeout(() => {
      socket.current.emit(
        "stopTyping",
        userName
      );
    }, 1000);
  }

  return () =>
    clearTimeout(timer.current);
}, [text, userName]);
```

---

# Auto Scroll

```js
useEffect(() => {
  messagesEndRef.current?.scrollIntoView({
    behavior: "smooth",
  });
}, [messages, roomNotices]);
```

---

# Message Object Structure

```js
{
  id: "uuid",
  sender: "vivek",
  text: "Hello",
  ts: 1710000000000
}
```

---

# Backend Events Required

Frontend expects these events from backend:

```js
onlineUsers
roomNotice
chatMessage
typing
stopTyping
```

---

# Common Issue

## Duplicate Messages

Problem:

Sender sees message twice.

Reason:

```js
setMessages(...)
```

and

```js
io.to(ROOM).emit(...)
```

both add the same message.

Solution:

```js
socket.to(ROOM).emit(
  "chatMessage",
  message
);
```

instead of

```js
io.to(ROOM).emit(
  "chatMessage",
  message
);
```

---

# Future Improvements

* Emoji Support
* Message Reactions
* Message Seen Status
* File Upload
* Image Sharing
* Voice Messages
* Private Chat
* Multiple Rooms
* Authentication
* MongoDB Message Storage

---

# Author

Vivek Kushwah
Built using React + Socket.IO + Tailwind CSS.
