import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import CertificateViewer from './CertificateViewer';
import styles from './TutorProfilePreviewModal.module.css';

const EDU_LABEL = {
  HIGH_SCHOOL: 'THPT', COLLEGE: 'Cao đẳng', BACHELOR: 'Đại học',
  MASTER: 'Thạc sĩ', PHD: 'Tiến sĩ',
};

const VERIFY_LABEL = {
  VERIFIED: { text: '✓ Đã xác minh', color: '#137333' },
  PENDING: { text: '⏳ Chờ xác minh', color: '#b45309' },
  REJECTED: { text: '✗ Bị từ chối', color: '#c5221f' },
  UNVERIFIED: { text: 'Chưa xác minh', color: '#6b7280' },
};

export default function TutorProfilePreviewModal({ tutorProfileId, application, onClose }) {
  const [tutor, setTutor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tutorProfileId) return;
    setLoading(true);
    api.get(`/tutors/${tutorProfileId}`)
      .then(res => {
        const t = res.data.data;
        setTutor(t);
        if (t.user?.id) {
          return api.get(`/reviews/user/${t.user.id}?size=5`);
        }
        return null;
      })
      .then(res => {
        if (res) setReviews(res.data.data.content || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [tutorProfileId]);

  if (!tutorProfileId) return null;

  const verify = VERIFY_LABEL[tutor?.verificationStatus || application?.tutorVerificationStatus]
    || VERIFY_LABEL.UNVERIFIED;

  return (
    <div className={styles.overlay} onClick={onClose} role="presentation">
      <div className={styles.modal} onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className={styles.modalHeader}>
          <h3>👤 Hồ sơ gia sư</h3>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Đóng">✕</button>
        </div>

        {loading ? (
          <p className={styles.loading}>⏳ Đang tải hồ sơ...</p>
        ) : !tutor ? (
          <p className={styles.loading}>Không tải được hồ sơ gia sư.</p>
        ) : (
          <div className={styles.body}>
            <div className={styles.profileTop}>
              <div className={styles.avatar}>👤</div>
              <div>
                <h2>{tutor.user?.fullName || application?.tutorName}</h2>
                <p className={styles.rating}>
                  ⭐ {Number(tutor.ratingAvg || application?.tutorRatingAvg || 0).toFixed(1)}
                  {' '}({tutor.totalReviews ?? application?.tutorTotalReviews ?? 0} đánh giá)
                </p>
                <span style={{ color: verify.color, fontSize: '0.85rem', fontWeight: 600 }}>
                  {verify.text}
                </span>
              </div>
            </div>

            <div className={styles.infoGrid}>
              <div><span>Trường</span><strong>{tutor.university || application?.tutorUniversity || '—'}</strong></div>
              <div><span>Chuyên ngành</span><strong>{tutor.major || application?.tutorMajor || '—'}</strong></div>
              <div><span>Kinh nghiệm</span><strong>{tutor.yearsExperience ?? application?.tutorYearsExperience ?? 0} năm</strong></div>
              <div><span>Học phí</span><strong>{(tutor.hourlyRate || application?.tutorHourlyRate)?.toLocaleString('vi-VN')} VNĐ/giờ</strong></div>
              <div><span>Trình độ</span><strong>{EDU_LABEL[tutor.educationLevel] || tutor.educationLevel || '—'}</strong></div>
              <div><span>Email</span><strong>{tutor.user?.email || application?.tutorEmail || '—'}</strong></div>
            </div>

            {(tutor.subjects?.length > 0 || application?.tutorSubjects?.length > 0) && (
              <div className={styles.section}>
                <h4>📚 Môn dạy</h4>
                <div className={styles.tags}>
                  {(tutor.subjects?.length ? tutor.subjects.map(s => (
                    <span key={s.id} className={styles.tag}>{s.subjectName}{s.gradeLevel ? ` · ${s.gradeLevel}` : ''}</span>
                  )) : application.tutorSubjects.map((s, i) => (
                    <span key={i} className={styles.tag}>{s}</span>
                  )))}
                </div>
              </div>
            )}

            {(tutor.bio || application?.tutorBio) && (
              <div className={styles.section}>
                <h4>Giới thiệu</h4>
                <p className={styles.bio}>{tutor.bio || application?.tutorBio}</p>
              </div>
            )}

            {application?.coverLetter && (
              <div className={styles.section}>
                <h4>📝 Thư ứng tuyển</h4>
                <p className={styles.bio}>{application.coverLetter}</p>
                {application.proposedFee && (
                  <p className={styles.proposedFee}>
                    💰 Đề xuất: <strong>{application.proposedFee.toLocaleString('vi-VN')} VNĐ</strong>
                  </p>
                )}
              </div>
            )}

            {tutor.certificates?.length > 0 && (
              <div className={styles.section}>
                <h4>🎓 Chứng chỉ</h4>
                <div className={styles.certList}>
                  {tutor.certificates.map(cert => (
                    <CertificateViewer key={cert.id} cert={cert} canDelete={false} />
                  ))}
                </div>
              </div>
            )}

            {reviews.length > 0 && (
              <div className={styles.section}>
                <h4>⭐ Đánh giá gần đây</h4>
                {reviews.map(r => (
                  <div key={r.id} className={styles.review}>
                    <strong>{r.reviewer?.fullName}</strong>
                    <span>{'⭐'.repeat(r.rating)}</span>
                    {r.comment && <p>{r.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className={styles.footer}>
          <Link to={`/tutors/${tutorProfileId}`} className={styles.btnOutline} onClick={onClose}>
            Mở trang đầy đủ →
          </Link>
          <button type="button" className={styles.btnPrimary} onClick={onClose}>Đóng</button>
        </div>
      </div>
    </div>
  );
}
