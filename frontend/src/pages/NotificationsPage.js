import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { markAllRead } from '../store/notificationSlice';
import api from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import styles from './NotificationsPage.module.css';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const dispatch = useDispatch();

  useEffect(() => {
    api.get('/notifications').then(res => setNotifications(res.data.data.content || []));
  }, []);

  const handleMarkAll = async () => {
    await api.patch('/notifications/read-all');
    dispatch(markAllRead());
    setNotifications(prev => prev.map(n => ({...n, isRead: true})));
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Thông báo</h2>
        <button onClick={handleMarkAll} className={styles.btnMarkAll}>Đánh dấu tất cả đã đọc</button>
      </div>
      <div className={styles.list}>
        {notifications.length === 0 ? (
          <p className={styles.empty}>Không có thông báo nào.</p>
        ) : notifications.map(n => (
          <div key={n.id} className={`${styles.item} ${!n.isRead ? styles.unread : ''}`}>
            <div className={styles.icon}>{getIcon(n.type)}</div>
            <div className={styles.content}>
              <strong>{n.title}</strong>
              <p>{n.body}</p>
              <span className={styles.time}>
                {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true, locale: vi })}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function getIcon(type) {
  const icons = {
    NEW_APPLICATION: '📝',
    APPLICATION_ACCEPTED: '✅',
    ESCROW_HELD: '🔒',
    ESCROW_RELEASED: '💰',
    ESCROW_REFUNDED: '↩️',
  };
  return icons[type] || '🔔';
}
