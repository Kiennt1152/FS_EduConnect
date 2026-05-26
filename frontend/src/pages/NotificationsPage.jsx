import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { markAllRead } from '../store/notificationSlice';
import api from '../services/api';
import toast from 'react-hot-toast';
import styles from './NotificationsPage.module.css';

const TYPE_ICONS = {
  NEW_APPLICATION:    '📝',
  APPLICATION_ACCEPTED: '✅',
  ESCROW_HELD:        '🔒',
  ESCROW_RELEASED:    '💰',
  ESCROW_REFUNDED:    '↩️',
  PAYMENT_SUCCESS:    '💳',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    api.get('/notifications')
      .then(res => setNotifications(res.data.data.content || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleMarkAll = async () => {
    try {
      await api.patch('/notifications/read-all');
      dispatch(markAllRead());
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.success('Đã đánh dấu tất cả đã đọc');
    } catch { toast.error('Có lỗi xảy ra'); }
  };

  const formatTime = (dt) => {
    if (!dt) return '';
    const d = new Date(dt);
    const now = new Date();
    const diff = Math.floor((now - d) / 1000);
    if (diff < 60) return 'Vừa xong';
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    return d.toLocaleDateString('vi-VN');
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>🔔 Thông báo</h2>
        <button onClick={handleMarkAll} className={styles.btnMarkAll}>
          ✓ Đánh dấu tất cả đã đọc
        </button>
      </div>

      {loading ? (
        <div className={styles.loading}>⏳ Đang tải...</div>
      ) : notifications.length === 0 ? (
        <div className={styles.empty}>
          <span>🔔</span>
          <p>Không có thông báo nào</p>
        </div>
      ) : (
        <div className={styles.list}>
          {notifications.map(n => (
            <div key={n.id} className={`${styles.item} ${!n.isRead ? styles.unread : ''}`}>
              <div className={styles.icon}>{TYPE_ICONS[n.type] || '🔔'}</div>
              <div className={styles.content}>
                <strong>{n.title}</strong>
                {n.body && <p>{n.body}</p>}
                <span className={styles.time}>{formatTime(n.createdAt)}</span>
              </div>
              {!n.isRead && <div className={styles.dot} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
