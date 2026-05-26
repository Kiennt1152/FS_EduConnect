import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import toast from 'react-hot-toast';
import styles from './DetailPage.module.css';

export default function TutorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useSelector(s => s.auth);
  const [tutor, setTutor] = useState(null);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    api.get(`/tutors/${id}`).then(res => {
      const t = res.data.data;
      setTutor(t);
      return api.get(`/reviews/user/${t.user?.id}`);
    }).then(res => setReviews(res.data.data.content || [])).catch(console.error);
  }, [id]);

  const handleChat = async () => {
    if (!token) { navigate('/login'); return; }
    try {
      await api.post(`/chat/conversations?withUserId=${tutor.user?.id}`);
      toast.success('Đã mở cuộc trò chuyện!');
      navigate('/chat');
    } catch { toast.error('Không thể mở chat'); }
  };

  if (!tutor) return <div className={styles.loading}>⏳ Đang tải...</div>;

  const eduLabel = { HIGH_SCHOOL:'THPT', COLLEGE:'Cao đẳng', BACHELOR:'Đại học', MASTER:'Thạc sĩ', PHD:'Tiến sĩ' };

  return (
    <div className={styles.container}>
      <div className={styles.main}>
        {/* Profile */}
        <div className={styles.card}>
          <div className={styles.tutorHeader}>
            <div className={styles.bigAvatar}>👤</div>
            <div className={styles.tutorMeta}>
              <h1>{tutor.user?.fullName}</h1>
              <p className={styles.ratingBig}>
                ⭐ {tutor.ratingAvg?.toFixed(1) || '0.0'} ({tutor.totalReviews || 0} đánh giá)
                {tutor.verificationStatus === 'VERIFIED' && <span style={{color:'#34a853',marginLeft:'0.5rem'}}>✓ Đã xác minh</span>}
              </p>
              <p>{eduLabel[tutor.educationLevel]} · {tutor.university}</p>
              <p>Chuyên ngành: {tutor.major}</p>
              <p>Kinh nghiệm: {tutor.yearsExperience} năm</p>
              <p style={{color:'#1a73e8',fontWeight:600,fontSize:'1.1rem',marginTop:'0.5rem'}}>
                {tutor.hourlyRate?.toLocaleString('vi-VN')} VNĐ/h
              </p>
            </div>
          </div>

          <div style={{display:'flex',gap:'0.5rem',flexWrap:'wrap',margin:'1rem 0'}}>
            {tutor.subjects?.map(s => (
              <span key={s.id} style={{background:'#e8f0fe',color:'#1a73e8',padding:'0.2rem 0.6rem',borderRadius:'4px',fontSize:'0.82rem'}}>
                {s.subjectName} - {s.gradeLevel}
              </span>
            ))}
          </div>

          {tutor.bio && (
            <div className={styles.description}>
              <h3>Giới thiệu</h3>
              <p>{tutor.bio}</p>
            </div>
          )}

          <button onClick={handleChat} className={styles.btnApply} style={{marginTop:'1rem'}}>
            💬 Nhắn tin với gia sư
          </button>
        </div>

        {/* Certificates */}
        {tutor.certificates?.length > 0 && (
          <div className={styles.card}>
            <h3>🎓 Bằng cấp & Chứng chỉ</h3>
            {tutor.certificates.map(cert => (
              <div key={cert.id} className={styles.certItem}>
                <div>
                  <strong>{cert.certificateName}</strong>
                  <p style={{fontSize:'0.85rem',color:'#666'}}>{cert.issuer} · {cert.issuedDate}</p>
                </div>
                {cert.verified && <span className={styles.verified}>✓ Đã xác minh</span>}
              </div>
            ))}
          </div>
        )}

        {/* Reviews */}
        <div className={styles.card}>
          <h3>⭐ Đánh giá từ học viên ({reviews.length})</h3>
          {reviews.length === 0 ? (
            <p className={styles.emptyText}>Chưa có đánh giá nào</p>
          ) : reviews.map(r => (
            <div key={r.id} className={styles.reviewItem}>
              <div className={styles.reviewHeader}>
                <strong>{r.reviewer?.fullName}</strong>
                <span className={styles.stars}>{'⭐'.repeat(r.rating)}</span>
              </div>
              {r.comment && <p style={{color:'#555',fontSize:'0.9rem'}}>{r.comment}</p>}
              <p style={{color:'#aaa',fontSize:'0.78rem',marginTop:'0.3rem'}}>
                {r.createdAt ? new Date(r.createdAt).toLocaleDateString('vi-VN') : ''}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
