// pages/index.tsx
import { useEffect, useState } from "react";
import socket from "../lib/socket";

export default function Home() {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    socket.on('connect', () => {
      console.log('✅ Connected to WebSocket server');
    });

    socket.on('pong', (msg) => {
      console.log('✅ Message from server:', msg);
      setMessages(prev => [...prev, msg]);
    });

    socket.on('private-message', (msg) => {
      console.log('✅ Message from server:', msg);
      setMessages(prev => [...prev, msg]);
    });

    return () => {
      socket.off('connect');
      socket.off('pong');
    };
  }, []);

  const sendMessage = () => {
    console.log('📤 Emitting ping...');
    socket.emit('ping', 'Hello from frontend');
  };

  return (
    <div>
      <h1>WebSocket Test</h1>
      <button onClick={() => {
        socket.emit('register_user', { userId: '12345' })
      }}>Login</button>
      <button onClick={sendMessage}>Send Message</button>
      <ul>
        {messages.map((msg, i) => (
          <li key={i}>{msg}</li>
        ))}
      </ul>
    </div>
  );
}
