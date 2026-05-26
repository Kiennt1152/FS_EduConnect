import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import api from '../services/api';
import { connectWebSocket } from '../services/websocket';
import styles from './ChatPage.module.css';

export default function ChatPage() {
  const { user } = useSelector(s => s.auth);
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [searchEmail, setSearchEmail] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Lắng nghe tin nhắn mới qua WebSocket
  useEffect(() => {
    if (!user) return;
    connectWebSocket(user.email, (msg) => {
      if (activeConv && msg.conversation?.id === activeConv.id) {
        setMessages(prev => [...prev, msg]);
      } else {
        loadConversations();
      }
    });
  }, [user, activeConv]);

  const loadConversations = async () => {
    try {
      const { data } = await api.get('/chat/conversations');
      setConversations(data.data || []);
    } catch (err) { console.error(err); }
  };

  const openConversation = async (conv) => {
    setActiveConv(conv);
    try {
      const { data } = await api.get(`/chat/conversations/${conv.id}/messages`);
      setMessages(data.data.content || []);
    } catch (err) { console.error(err); }
  };

  const startNewChat = async () => {
    if (!searchEmail.trim()) return;
    try {
      // Tìm user theo email rồi tạo conversation
      const { data } = await api.post(`/chat/conversations?withUserId=${searchEmail}`);
      setActiveConv(data.data);
      setMessages([]);
      setSearchEmail('');
      loadConversations();
    } catch (err) {
      alert('Không tìm thấy người dùng');
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || !activeConv) return;
    const content = input.trim();
    setInput('');
    try {
      const { data } = await api.post(`/chat/conversations/${activeConv.id}/messages`, { content });
      setMessages(prev => [...prev, data.data]);
    } catch (err) { console.error(err); }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const getOtherParticipant = (conv) => {
    if (!conv || !user) return null;
    return conv.participantOne?.id === user.id ? conv.participantTwo : conv.participantOne;
  };

  return (
    <div className={styles.container}>
      {/* Sidebar */}
      <div className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h3>Tin nhắn</h3>
        </div>
        <div className={styles.newChat}>
          <input
            placeholder="Nhập ID người dùng..."
            value={searchEmail}
            onChange={e => setSearchEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && startNewChat()}
          />
          <button onClick={startNewChat}>+</button>
        </div>
        <div className={styles.convList}>
          {conversations.length === 0 ? (
            <p className={styles.empty}>Chưa có cuộc trò chuyện nào</p>
          ) : conversations.map(conv => {
            const other = getOtherParticipant(conv);
            return (
              <div
                key={conv.id}
                className={`${styles.convItem} ${activeConv?.id === conv.id ? styles.active : ''}`}
                onClick={() => openConversation(conv)}
              >
                <div className={styles.avatar}>👤</div>
                <div className={styles.convInfo}>
                  <strong>{other?.fullName || 'Người dùng'}</strong>
                  <span className={styles.role}>{other?.role}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chat area */}
      <div className={styles.chatArea}>
        {activeConv ? (
          <>
            <div className={styles.chatHeader}>
              <div className={styles.avatar}>👤</div>
              <div>
                <strong>{getOtherParticipant(activeConv)?.fullName}</strong>
                <span className={styles.role}>{getOtherParticipant(activeConv)?.role}</span>
              </div>
            </div>
            <div className={styles.messages}>
              {messages.map((msg, i) => (
                <div
                  key={msg.id || i}
                  className={`${styles.msgRow} ${msg.sender?.id === user?.id ? styles.mine : styles.theirs}`}
                >
                  <div className={styles.bubble}>
                    <p>{msg.content}</p>
                    <span className={styles.time}>
                      {msg.sentAt ? new Date(msg.sentAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
            <div className={styles.inputArea}>
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Nhập tin nhắn... (Enter để gửi)"
                rows={2}
              />
              <button onClick={sendMessage} disabled={!input.trim()}>
                ➤
              </button>
            </div>
          </>
        ) : (
          <div className={styles.placeholder}>
            <span>💬</span>
            <p>Chọn một cuộc trò chuyện hoặc bắt đầu chat mới</p>
          </div>
        )}
      </div>
    </div>
  );
}
