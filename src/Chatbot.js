import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Chatbot.css";
import cocoAvatar from "./assets/coco.png";

function Chatbot() {
  const [messages, setMessages] = useState([
    { sender: "coco", text: "Hi! I'm Coco 🩷 How can I support you today?" },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("user"));
    if (savedUser) setUser(savedUser);
  }, []);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { sender: "you", text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model: "openai/gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content:
                "You are Coco, a sweet mental health companion. Reply warmly like a best friend, using soft and caring language.",
            },
            { role: "user", content: input },
          ],
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer sk-YOUR-OPENROUTER-KEY`,
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "Coco Chatbot",
          },
        }
      );

      const cocoReply = {
        sender: "coco",
        text: res.data.choices[0].message.content,
      };

      setTimeout(() => {
        setMessages((prev) => [...prev, cocoReply]);
        setIsTyping(false);
      }, 1000);
    } catch (err) {
      console.error("Coco error:", err);
      setMessages((prev) => [
        ...prev,
        {
          sender: "coco",
          text: "Oops! Something went wrong 🥲 Try again later.",
        },
      ]);
      setIsTyping(false);
    }
  };

  return (
    <div className="chat-glass-container">
      <div className="glass-chatbox">
        {/* Glass header with both Coco + User */}
        <div className="glass-header">
          <img src={cocoAvatar} alt="Coco" className="avatar" />
          <span style={{ flex: 1 }}>Coco 🤎</span>

          {user && (
            <div className="user-info">
              <img src={user.avatar} alt="User" className="avatar" />
              <span>{user.name}</span>
            </div>
          )}
        </div>

        {/* Chat messages */}
        <div className="glass-messages">
          {messages.map((m, i) => (
            <div key={i} className={`bubble ${m.sender}`}>
              <span>{m.text}</span>
            </div>
          ))}
          {isTyping && (
            <div className="bubble coco typing">
              <span>
                <span className="dot"></span>
                <span className="dot"></span>
                <span className="dot"></span>
              </span>
            </div>
          )}
        </div>

        {/* Input */}
        <form className="glass-input-area" onSubmit={sendMessage}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Talk to Coco..."
          />
          <button type="submit">➤</button>
        </form>
      </div>
    </div>
  );
}

export default Chatbot;
