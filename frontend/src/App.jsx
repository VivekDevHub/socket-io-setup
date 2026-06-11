import { useEffect, useRef, useState } from 'react';
import { connectWS } from './ws';

export default function App() {
    const socket = useRef(null);
    const timer = useRef(null);
    const messagesEndRef = useRef(null);

    const [userName, setUserName] = useState('');
    const [inputName, setInputName] = useState('');
    const [showNamePopup, setShowNamePopup] = useState(true);

    const [messages, setMessages] = useState([]);
    const [roomNotices, setRoomNotices] = useState([]);
    const [typers, setTypers] = useState([]);

    const [text, setText] = useState('');
    const [onlineUsers, setOnlineUsers] = useState(0);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        socket.current = connectWS();

        socket.current.on('connect', () => {
            setConnected(true);
        });

        socket.current.on('disconnect', () => {
            setConnected(false);
        });

        socket.current.on('onlineUsers', (count) => {
            setOnlineUsers(count);
        });

        socket.current.on('roomNotice', (notice) => {
            setRoomNotices((prev) => [
                ...prev,
                {
                    id: crypto.randomUUID(),
                    text: notice,
                },
            ]);
        });

      socket.current.on('chatMessage', (msg) => {
    console.log('Received Message =>', msg);

    setMessages((prev) => [...prev, msg]);
});

        socket.current.on('typing', (name) => {
            setTypers((prev) => {
                if (!prev.includes(name)) {
                    return [...prev, name];
                }
                return prev;
            });
        });

        socket.current.on('stopTyping', (name) => {
            setTypers((prev) =>
                prev.filter((item) => item !== name)
            );
        });

        return () => {
            socket.current?.off('connect');
            socket.current?.off('disconnect');
            socket.current?.off('onlineUsers');
            socket.current?.off('roomNotice');
            socket.current?.off('chatMessage');
            socket.current?.off('typing');
            socket.current?.off('stopTyping');
            socket.current?.disconnect();
        };
    }, []);

    useEffect(() => {
        if (!userName) return;

        if (text.trim()) {
            socket.current.emit('typing', userName);
            clearTimeout(timer.current);

            timer.current = setTimeout(() => {
                socket.current.emit('stopTyping', userName);
            }, 1000);
        }

        return () => clearTimeout(timer.current);
    }, [text, userName]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth',
        });
    }, [messages, roomNotices]);

    function formatTime(ts) {
        const d = new Date(ts);

        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');

        return `${hh}:${mm}`;
    }

    function handleNameSubmit(e) {
        e.preventDefault();

        const trimmed = inputName.trim();

        if (!trimmed) return;

        socket.current.emit('joinRoom', trimmed);

        setUserName(trimmed);
        setShowNamePopup(false);
    }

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

        socket.current.emit('chatMessage', msg);

        socket.current.emit('stopTyping', userName);

        setText('');
    }

    function handleKeyDown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    }

    return (
        <div className="min-h-screen bg-zinc-100 flex items-center justify-center p-4">
            {showNamePopup && (
                <div className="fixed inset-0 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
                        <h2 className="text-xl font-semibold">
                            Enter Your Name
                        </h2>

                        <p className="text-gray-500 text-sm mt-2">
                            Join the realtime group chat.
                        </p>

                        <form
                            onSubmit={handleNameSubmit}
                            className="mt-4"
                        >
                            <input
                                autoFocus
                                value={inputName}
                                onChange={(e) =>
                                    setInputName(e.target.value)
                                }
                                placeholder="Your name"
                                className="w-full border rounded-md px-3 py-2 outline-green-500"
                            />

                            <button
                                type="submit"
                                className="mt-3 bg-green-500 text-white px-4 py-2 rounded-md float-right"
                            >
                                Continue
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {!showNamePopup && (
                <div className="w-full max-w-3xl h-[90vh] bg-white rounded-xl shadow-lg flex flex-col overflow-hidden">
                    {/* HEADER */}
                    <div className="flex items-center justify-between px-4 py-3 border-b">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-green-700 text-white flex items-center justify-center font-bold">
                                R
                            </div>

                            <div>
                                <h3 className="font-semibold">
                                    Realtime Group Chat
                                </h3>

                                <div className="text-xs text-gray-500">
                                    👥 {onlineUsers} Online
                                </div>

                                {typers.length > 0 && (
                                    <div className="text-xs text-green-600">
                                        {typers.join(', ')} typing...
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="text-right">
                            <div className="font-medium">
                                {userName}
                            </div>

                            <div
                                className={`text-xs ${
                                    connected
                                        ? 'text-green-600'
                                        : 'text-red-500'
                                }`}
                            >
                                ●{' '}
                                {connected
                                    ? 'Connected'
                                    : 'Disconnected'}
                            </div>
                        </div>
                    </div>

                    {/* MESSAGES */}
                    <div className="flex-1 overflow-y-auto p-4 bg-zinc-100">
                        {roomNotices.map((notice) => (
                            <div
                                key={notice.id}
                                className="text-center text-xs text-gray-500 my-2"
                            >
                                {notice.text}
                            </div>
                        ))}

                        {messages.map((m) => {
                            const mine = m.sender === userName;

                            return (
                                <div
                                    key={m.id}
                                    className={`flex ${
                                        mine
                                            ? 'justify-end'
                                            : 'justify-start'
                                    }`}
                                >
                                    <div
                                        className={`max-w-[75%] px-4 py-2 rounded-2xl mb-3 shadow ${
                                            mine
                                                ? 'bg-green-100'
                                                : 'bg-white'
                                        }`}
                                    >
                                        <div>{m.text}</div>

                                        <div className="flex justify-between gap-5 mt-1 text-xs">
                                            <span className="font-semibold">
                                                {m.sender}
                                            </span>

                                            <span className="text-gray-500">
                                                {formatTime(m.ts)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* INPUT */}
                    <div className="border-t p-3 bg-white">
                        <div className="flex gap-2">
                            <textarea
                                rows={1}
                                value={text}
                                onChange={(e) =>
                                    setText(e.target.value)
                                }
                                onKeyDown={handleKeyDown}
                                placeholder="Type a message..."
                                className="flex-1 border rounded-full px-4 py-3 resize-none outline-none"
                            />

                            <button
                                onClick={sendMessage}
                                className="bg-green-500 text-white px-5 rounded-full"
                            >
                                Send
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}