import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import toast from 'react-hot-toast';
import styles from './DetailPage.module.css';

export default function ClassDetailPage() {
  const { id } = useParams();
  const { user, token } = useSelector(s => s.auth);
  const [cls, setCls] = useState(null);
  const [applications, setApplications] = useState([]);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    api.get(`/classes/${id}`).then(res => setCls(res.data.data)).catch(console.error);
  }, [id]);

  useEffect(() => {
    if (token && cls && cls.postedBy?.id === user?.id) {
      api.get(`/classes/${id}/applications`).then(res => setApplications(res.data.data.content || [])).catch(() => {});
    }
  }, [cls, token, user, id]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await api.post(`/classes/${id}/apply`, null, { params: { coverLetter } });
      toast.success('Ứng tuyển thành công!');
      setCoverLetter('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally { setApplying(false); }
  };

  const handleAccept = async (appId) => {
    try {
      await api.patch(`/classes/applications/${appId}/accept`);
      toast.success('Đã chấp nhận ứng tuyển!');
      setApplications(prev => prev.map(a => a.id === appId ? {...a, status: 'ACCEPTED'} : a));
    } catch (err) { toast.error(err.response?.data?.message || 'Lỗi'); }
  };

  const handleChat = async (tutorId) => {
    try {
      await api.post(`/chat/conversations?withUserId=${tutorId}`);
      toast.success('Đã mở cuộc trò chuyện');
    } catch (err) { toast.error('Không thể mở chat'); }
  };

  if (!cls) return <div className={styles.loading}>⏳ Đang tải...</div>;

  const modeLabel = { ONLINE: 'Online', OFFLINE: 'Offline', BOTH: 'Cả hai' };
  const isOwner = cls.postedBy?.id === user?.id;
  const isTutor = user?.role === 'TUTOR';

  return (
    <div className={styles.container}>
      <div className={styles.main}>
        {/* Class info */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.subject}>{cls.subject}</span>
            <span className={`${styles.modeBadge} ${styles[cls.teachingMode?.toLowerCase()]}`}>
              {modeLabel[cls.teachingMode]}
            </span>
            <span className={`${styles.statusBadge} ${styles[cls.status?.toLowerCase()]}`}>{cls.status}</span>
          </div>
          <h1>{cls.title}</h1>
          <div className={styles.metaGrid}>
            {cls.city && <div className={styles.metaItem}><span>📍</span><span>{cls.district ? `${cls.district}, ` : ''}{cls.city}</span></div>}
            <div className={styles.metaItem}><span>📚</span><span>Cấp: {cls.gradeLevel || 'Tất cả'}</span></div>
            <div className={styles.metaItem}><span>📅</span><span>{cls.sessionsPerWeek} buổi/tuần · {cls.sessionDurationMinutes} phút/buổi</span></div>
            {cls.startDate && <div className={styles.metaItem}><span>🗓️</span><span>Bắt đầu: {new Date(cls.startDate).toLocaleDateString('vi-VN')}</span></div>}
          </div>
          <div className={styles.feeBox}>
            <p>Học phí</p>
            <h2>{cls.tuitionFee?.toLocaleString('vi-VN')} VNĐ<span>/{cls.feeType === 'PER_MONTH' ? 'tháng' : 'buổi'}</span></h2>
          </div>
          {cls.description && (
            <div className={styles.description}>
              <h3>Mô tả yêu cầu</h3>
              <p>{cls.description}</p>
            </div>
          )}
        </div>

        {/* Tutor apply */}
        {token && isTutor && cls.status === 'OPEN' && (
          <div className={styles.card}>
            <h3>📝 Ứng tuyển dạy lớp này</h3>
            <textarea
              value={coverLetter}
              onChange={e => setCoverLetter(e.target.value)}
              placeholder="Giới thiệu bản thân, kinh nghiệm và lý do bạn phù hợp với lớp này..."
              rows={4}
              className={styles.textarea}
            />
            <button onClick={handleApply} disabled={applying} className={styles.btnApply}>
              {applying ? 'Đang gửi...' : '🚀 Gửi đơn ứng tuyển'}
            </button>
          </div>
        )}

        {/* Applications list for owner */}
        {token && isOwner && (
          <div className={styles.card}>
            <h3>📋 Đơn ứng tuyển ({applications.length})</h3>
            {applications.length === 0 ? (
              <p className={styles.emptyText}>Chưa có gia sư nào ứng tuyển</p>
            ) : applications.map(app => (
              <div key={app.id} className={styles.appItem}>
                <div className={styles.appLeft}>
                  <strong>{app.tutor?.fullName}</strong>
                  {app.coverLetter && <p>{app.coverLetter}</p>}
                  {app.proposedFee && <p>💰 Đề xuất: {app.proposedFee?.toLocaleString('vi-VN')} VNĐ</p>}
                  <span className={`${styles.appStatus} ${styles[app.status?.toLowerCase()]}`}>{app.status}</span>
                </div>
                <div className={styles.appActions}>
                  {app.status === 'PENDING' && (
                    <button onClick={() => handleAccept(app.id)} className={styles.btnAccept}>✓ Chấp nhận</button>
                  )}
                  <button onClick={() => handleChat(app.tutor?.id)} className={styles.btnChat}>💬 Chat</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!token && (
          <div className={styles.card} style={{textAlign:'center'}}>
            <p>Vui lòng <Link to="/login" style={{color:'#1a73e8',fontWeight:600}}>đăng nhập</Link> để ứng tuyển hoặc liên hệ</p>
          </div>
        )}
      </div>
    </div>
  );
}
