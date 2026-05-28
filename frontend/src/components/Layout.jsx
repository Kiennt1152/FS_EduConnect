import React, { useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';
import { addNotification, setUnreadCount } from '../store/notificationSlice';
import { connectWebSocket, disconnectWebSocket } from '../services/websocket';
import api from '../services/api';
import styles from './Layout.module.css';
import ChatbotWidget from './ChatbotWidget';

export default function Layout() {
  const { user, token } = useSelector(s => s.auth);
  const { unreadCount } = useSelector(s => s.notifications);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (token && user) {
      api.get('/notifications/unread-count')
        .then(res => dispatch(setUnreadCount(res.data.data.count)))
        .catch(() => {});
      connectWebSocket(user.email, (notification) => {
        dispatch(addNotification(notification));
      });
    }
    return () => disconnectWebSocket();
  }, [token, user, dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <div className={styles.wrapper}>
      <nav className={styles.navbar}>
        <Link to="/" className={styles.brand}>🎓 EduConnect</Link>
        <div className={styles.navLinks}>
          <Link to="/classes">Tìm lớp học</Link>
          <Link to="/tutors">Tìm gia sư</Link>
          {(user?.role === 'CLIENT' || user?.role === 'PROVIDER') && (
            <Link to="/post-class">Đăng lớp</Link>
          )}
        </div>
        <div className={styles.navRight}>
          {token ? (
            <>
              <Link to="/chat" className={styles.navIcon} title="Tin nhắn">💬</Link>
              <Link to="/notifications" className={styles.notifBell} title="Thông báo">
                🔔{unreadCount > 0 && <span className={styles.badge}>{unreadCount}</span>}
              </Link>
              <Link to="/payment" className={styles.navIcon} title="Ví tiền">💰</Link>
              <Link to="/dashboard" className={styles.userName}>{user?.fullName}</Link>
              {(user?.role === 'TUTOR' || user?.role === 'PROVIDER') && (
                <Link to="/profile/setup" className={styles.navIcon} title="Hồ sơ">👤</Link>
              )}
              {user?.role === 'ADMIN' && <Link to="/admin" className={styles.adminLink}>⚙️ Admin</Link>}
              <button onClick={handleLogout} className={styles.btnLogout}>Đăng xuất</button>
            </>
          ) : (
            <>
              <Link to="/login" className={styles.btnLogin}>Đăng nhập</Link>
              <Link to="/register" className={styles.btnRegister}>Đăng ký</Link>
            </>
          )}
        </div>
      </nav>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <p>© 2026 EduConnect – Hệ sinh thái kết nối gia sư | SEP490_G101</p>
      </footer>

      {/* Chatbot widget luôn hiển thị */}
      <ChatbotWidget />
    </div>
  );
}
