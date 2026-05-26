import React, { useState, useRef, useEffect } from 'react';
import api from '../services/api';
import styles from './ChatbotWidget.module.css';

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Xin chào! Tôi là trợ lý EduConnect. Tôi có thể giúp gì cho bạn? 😊' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text) return;
    setMessages(prev => [...prev, { role: 'user', text }]);
    setInput('');
    setLoading(true);
    try {
      const { data } = await api.post('/chatbot/ask', { message: text });
      setMessages(prev => [...prev, { role: 'bot', text: data.data.message }]);
    } catch {
      setMessages(prev => [...prev, { role: 'bot', text: 'Xin lỗi, có lỗi xảy ra. Vui lòng thử lại.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  return (
    <div className={styles.container}>
      {open && (
        <div className={styles.window}>
          <div className={styles.header}>
            <span>🤖 Trợ lý EduConnect</span>
            <button onClick={() => setOpen(false)}>✕</button>
          </div>
          <div className={styles.messages}>
            {messages.map((m, i) => (
              <div key={i} className={`${styles.msg} ${m.role === 'user' ? styles.user : styles.bot}`}>
                <div className={styles.bubble}>{m.text}</div>
              </div>
            ))}
            {loading && (
              <div className={`${styles.msg} ${styles.bot}`}>
                <div className={styles.bubble}>
                  <span className={styles.typing}>●●●</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <div className={styles.inputArea}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Nhập câu hỏi..."
              rows={2}
            />
            <button onClick={sendMessage} disabled={loading || !input.trim()}>Gửi</button>
          </div>
        </div>
      )}
      <button className={styles.fab} onClick={() => setOpen(o => !o)} title="Trợ lý AI">
        {open ? '✕' : '🤖'}
      </button>
    </div>
  );
}
