import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import api from '../services/api';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const { user } = useSelector(s => s.auth);
  const [myClasses, setMyClasses] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [classRes, walletRes] = await Promise.all([
          api.get('/classes/my'),
          api.get('/wallet/me'),
        ]);
        setMyClasses(classRes.data.data.content || []);
        setWallet(walletRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <p>Đang tải...</p>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2>Xin chào, {user?.fullName} 👋</h2>
          <p className={styles.role}>Vai trò: <strong>{user?.role}</strong></p>
        </div>
        {wallet && (
          <div className={styles.walletCard}>
            <p>Số dư ví</p>
            <h3>{wallet.balance?.toLocaleString('vi-VN')} VNĐ</h3>
          </div>
        )}
      </div>

      <div className={styles.actions}>
        {(user?.role === 'CLIENT' || user?.role === 'PROVIDER') && (
          <Link to="/post-class" className={styles.actionBtn}>+ Đăng lớp mới</Link>
        )}
        {user?.role === 'TUTOR' && (
          <Link to="/classes" className={styles.actionBtn}>🔍 Tìm lớp học</Link>
        )}
        {user?.role === 'ADMIN' && (
          <Link to="/admin" className={styles.actionBtn}>⚙️ Quản trị hệ thống</Link>
        )}
      </div>

      <section className={styles.section}>
        <h3>Lớp học của tôi</h3>
        {myClasses.length === 0 ? (
          <p className={styles.empty}>Chưa có lớp học nào.</p>
        ) : (
          <div className={styles.classGrid}>
            {myClasses.map(cls => (
              <Link to={`/classes/${cls.id}`} key={cls.id} className={styles.classCard}>
                <div className={styles.classTop}>
                  <span className={styles.subject}>{cls.subject}</span>
                  <span className={`${styles.status} ${styles[cls.status?.toLowerCase()]}`}>{cls.status}</span>
                </div>
                <h4>{cls.title}</h4>
                <p>📍 {cls.district}, {cls.city}</p>
                <p>💰 {cls.tuitionFee?.toLocaleString('vi-VN')} VNĐ</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
