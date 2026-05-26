import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import api from '../services/api';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const { user } = useSelector(s => s.auth);
  const [myClasses, setMyClasses] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const promises = [api.get('/wallet/me')];
        if (user?.role === 'CLIENT' || user?.role === 'PROVIDER') {
          promises.push(api.get('/classes/my'));
        }
        if (user?.role === 'TUTOR') {
          promises.push(api.get('/classes/my-applications'));
        }
        const results = await Promise.allSettled(promises);
        if (results[0].status === 'fulfilled') setWallet(results[0].value.data.data);
        if (results[1]?.status === 'fulfilled') {
          const content = results[1].value.data.data.content || [];
          if (user?.role === 'TUTOR') setMyApplications(content);
          else setMyClasses(content);
        }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, [user]);

  if (loading) return <div className={styles.loading}>⏳ Đang tải...</div>;

  const roleLabel = { TUTOR: '🧑‍🏫 Gia sư', CLIENT: '👨‍👩‍👧 Phụ huynh', PROVIDER: '🏫 Trung tâm', ADMIN: '⚙️ Admin' };
  const statusColor = { OPEN: '#34a853', ASSIGNED: '#f59e0b', CLOSED: '#6b7280', CANCELLED: '#ef4444' };
  const appStatusColor = { PENDING: '#f59e0b', ACCEPTED: '#34a853', REJECTED: '#ef4444', WITHDRAWN: '#6b7280' };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h2>Xin chào, {user?.fullName} 👋</h2>
          <span className={styles.roleBadge}>{roleLabel[user?.role]}</span>
        </div>
        {wallet && (
          <div className={styles.walletCard}>
            <p>Số dư ví</p>
            <h3>{wallet.balance?.toLocaleString('vi-VN')} <span>VNĐ</span></h3>
            <Link to="/payment" className={styles.topupLink}>+ Nạp tiền</Link>
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className={styles.actions}>
        {(user?.role === 'CLIENT' || user?.role === 'PROVIDER') && (
          <Link to="/post-class" className={styles.actionBtn}>📝 Đăng lớp mới</Link>
        )}
        {user?.role === 'TUTOR' && (
          <Link to="/classes" className={styles.actionBtn}>🔍 Tìm lớp học</Link>
        )}
        <Link to="/chat" className={styles.actionBtn}>💬 Tin nhắn</Link>
        <Link to="/notifications" className={styles.actionBtn}>🔔 Thông báo</Link>
        {user?.role === 'ADMIN' && (
          <Link to="/admin" className={styles.actionBtn} style={{background:'#ea4335'}}>⚙️ Quản trị</Link>
        )}
      </div>

      {/* My Classes (CLIENT / PROVIDER) */}
      {(user?.role === 'CLIENT' || user?.role === 'PROVIDER') && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h3>📋 Lớp học của tôi</h3>
            <Link to="/post-class" className={styles.sectionLink}>+ Đăng lớp mới</Link>
          </div>
          {myClasses.length === 0 ? (
            <div className={styles.empty}>
              <p>Chưa có lớp học nào.</p>
              <Link to="/post-class" className={styles.emptyBtn}>Đăng lớp đầu tiên</Link>
            </div>
          ) : (
            <div className={styles.classGrid}>
              {myClasses.map(cls => (
                <Link to={`/classes/${cls.id}`} key={cls.id} className={styles.classCard}>
                  <div className={styles.classTop}>
                    <span className={styles.subjectTag}>{cls.subject}</span>
                    <span className={styles.statusDot} style={{ background: statusColor[cls.status] || '#aaa' }}>
                      {cls.status}
                    </span>
                  </div>
                  <h4>{cls.title}</h4>
                  {cls.city && <p>📍 {cls.district ? `${cls.district}, ` : ''}{cls.city}</p>}
                  <p>💰 {cls.tuitionFee?.toLocaleString('vi-VN')} VNĐ/{cls.feeType === 'PER_MONTH' ? 'tháng' : 'buổi'}</p>
                  <p style={{ color: '#aaa', fontSize: '0.78rem', marginTop: '0.4rem' }}>
                    {cls.createdAt ? new Date(cls.createdAt).toLocaleDateString('vi-VN') : ''}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* My Applications (TUTOR) */}
      {user?.role === 'TUTOR' && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h3>📨 Đơn ứng tuyển của tôi</h3>
            <Link to="/classes" className={styles.sectionLink}>Tìm thêm lớp</Link>
          </div>
          {myApplications.length === 0 ? (
            <div className={styles.empty}>
              <p>Chưa có đơn ứng tuyển nào.</p>
              <Link to="/classes" className={styles.emptyBtn}>Tìm lớp học ngay</Link>
            </div>
          ) : (
            <div className={styles.classGrid}>
              {myApplications.map(app => (
                <Link to={`/classes/${app.classListing?.id}`} key={app.id} className={styles.classCard}>
                  <div className={styles.classTop}>
                    <span className={styles.subjectTag}>{app.classListing?.subject}</span>
                    <span className={styles.statusDot}
                      style={{ background: appStatusColor[app.status] || '#aaa' }}>
                      {app.status}
                    </span>
                  </div>
                  <h4>{app.classListing?.title}</h4>
                  {app.proposedFee && <p>💰 Đề xuất: {app.proposedFee?.toLocaleString('vi-VN')} VNĐ</p>}
                  <p style={{ color: '#aaa', fontSize: '0.78rem', marginTop: '0.4rem' }}>
                    Ứng tuyển: {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString('vi-VN') : ''}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
