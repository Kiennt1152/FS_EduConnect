import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import toast from 'react-hot-toast';
import styles from './DetailPage.module.css';

export default function ClassDetailPage() {
  const { id } = useParams();
  const { user, token } = useSelector(s => s.auth);
  const [cls, setCls] = useState(null);
  const [applications, setApplications] = useState([]);
  const [applying, setApplying] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  useEffect(() => {
    api.get(`/classes/${id}`).then(res => setCls(res.data.data));
    if (token && user?.role !== 'TUTOR') {
      api.get(`/classes/${id}/applications`).then(res => setApplications(res.data.data.content || [])).catch(() => {});
    }
  }, [id, token, user]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await api.post(`/classes/${id}/apply`, null, { params: { coverLetter } });
      toast.success('Ứng tuyển thành công!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setApplying(false);
    }
  };

  const handleAccept = async (appId) => {
    try {
      await api.patch(`/classes/applications/${appId}/accept`);
      toast.success('Đã chấp nhận ứng tuyển!');
      setApplications(prev => prev.map(a => a.id === appId ? {...a, status: 'ACCEPTED'} : a));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  if (!cls) return <p>Đang tải...</p>;

  return (
    <div className={styles.container}>
      <div className={styles.main}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.subject}>{cls.subject}</span>
            <span className={`${styles.mode} ${styles[cls.teachingMode?.toLowerCase()]}`}>{cls.teachingMode}</span>
          </div>
          <h1>{cls.title}</h1>
          <div className={styles.meta}>
            <span>📍 {cls.address}, {cls.district}, {cls.city}</span>
            <span>📚 Cấp: {cls.gradeLevel}</span>
            <span>📅 {cls.sessionsPerWeek} buổi/tuần · {cls.sessionDurationMinutes} phút/buổi</span>
          </div>
          <div className={styles.feeBox}>
            <p>Học phí</p>
            <h2>{cls.tuitionFee?.toLocaleString('vi-VN')} VNĐ/{cls.feeType === 'PER_MONTH' ? 'tháng' : 'buổi'}</h2>
          </div>
          {cls.description && (
            <div className={styles.description}>
              <h3>Mô tả</h3>
              <p>{cls.description}</p>
            </div>
          )}
        </div>

        {/* Tutor apply section */}
        {token && user?.role === 'TUTOR' && cls.status === 'OPEN' && (
          <div className={styles.card}>
            <h3>Ứng tuyển dạy lớp này</h3>
            <textarea
              value={coverLetter}
              onChange={e => setCoverLetter(e.target.value)}
              placeholder="Giới thiệu bản thân và lý do bạn phù hợp với lớp này..."
              rows={4}
              className={styles.textarea}
            />
            <button onClick={handleApply} disabled={applying} className={styles.btnApply}>
              {applying ? 'Đang gửi...' : 'Gửi đơn ứng tuyển'}
            </button>
          </div>
        )}

        {/* Applications list for class owner */}
        {token && cls.postedBy?.id === user?.id && applications.length > 0 && (
          <div className={styles.card}>
            <h3>Đơn ứng tuyển ({applications.length})</h3>
            {applications.map(app => (
              <div key={app.id} className={styles.appItem}>
                <div>
                  <strong>{app.tutor?.fullName}</strong>
                  <p>{app.coverLetter}</p>
                  <span className={`${styles.appStatus} ${styles[app.status?.toLowerCase()]}`}>{app.status}</span>
                </div>
                {app.status === 'PENDING' && (
                  <button onClick={() => handleAccept(app.id)} className={styles.btnAccept}>Chấp nhận</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
