import React, { useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';
import { addNotification, setUnreadCount } from '../store/notificationSlice';
import { connectWebSocket, disconnectWebSocket } from '../services/websocket';
import api from '../services/api';
import styles from './Layout.module.css';

export default function Layout() {
  const { user, token } = useSelector(s => s.auth);
  const { unreadCount } = useSelector(s => s.notifications);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (token && user) {
      // Fetch unread count
      api.get('/notifications/unread-count').then(res => {
        dispatch(setUnreadCount(res.data.data.count));
      }).catch(() => {});

      // Connect WebSocket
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
          {user?.role === 'CLIENT' || user?.role === 'PROVIDER' ? (
            <Link to="/post-class">Đăng lớp</Link>
          ) : null}
        </div>
        <div className={styles.navRight}>
          {token ? (
            <>
              <Link to="/notifications" className={styles.notifBell}>
                🔔 {unreadCount > 0 && <span className={styles.badge}>{unreadCount}</span>}
              </Link>
              <Link to="/dashboard">{user?.fullName}</Link>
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
        <p>© 2026 EduConnect - Hệ sinh thái kết nối gia sư</p>
      </footer>
    </div>
  );
}
