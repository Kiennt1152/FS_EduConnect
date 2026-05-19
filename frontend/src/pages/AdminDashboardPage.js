import React, { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import styles from './AdminDashboardPage.module.css';

export default function AdminDashboardPage() {
  const [pendingTutors, setPendingTutors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/tutors/pending').then(res => {
      setPendingTutors(res.data.data || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleVerify = async (tutorId, status) => {
    try {
      await api.patch(`/admin/tutors/${tutorId}/verify`, { status });
      toast.success(`Đã ${status === 'VERIFIED' ? 'xác minh' : 'từ chối'} gia sư`);
      setPendingTutors(prev => prev.filter(t => t.id !== tutorId));
    } catch (err) {
      toast.error('Có lỗi xảy ra');
    }
  };

  return (
    <div className={styles.container}>
      <h2>Quản trị hệ thống</h2>

      <section className={styles.section}>
        <h3>Gia sư chờ xác minh ({pendingTutors.length})</h3>
        {loading ? <p>Đang tải...</p> : pendingTutors.length === 0 ? (
          <p className={styles.empty}>Không có gia sư nào chờ xác minh.</p>
        ) : (
          <div className={styles.table}>
            <div className={styles.tableHeader}>
              <span>Họ tên</span>
              <span>Email</span>
              <span>Trường</span>
              <span>Chuyên ngành</span>
              <span>Thao tác</span>
            </div>
            {pendingTutors.map(tutor => (
              <div key={tutor.id} className={styles.tableRow}>
                <span>{tutor.user?.fullName}</span>
                <span>{tutor.user?.email}</span>
                <span>{tutor.university}</span>
                <span>{tutor.major}</span>
                <div className={styles.actions}>
                  <button onClick={() => handleVerify(tutor.id, 'VERIFIED')} className={styles.btnVerify}>✓ Xác minh</button>
                  <button onClick={() => handleVerify(tutor.id, 'REJECTED')} className={styles.btnReject}>✗ Từ chối</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
