import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import styles from './DetailPage.module.css';

export default function TutorDetailPage() {
  const { id } = useParams();
  const [tutor, setTutor] = useState(null);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    api.get(`/tutors/${id}`).then(res => {
      setTutor(res.data.data);
      return api.get(`/reviews/user/${res.data.data.user?.id}`);
    }).then(res => setReviews(res.data.data.content || [])).catch(console.error);
  }, [id]);

  if (!tutor) return <p>Đang tải...</p>;

  return (
    <div className={styles.container}>
      <div className={styles.main}>
        <div className={styles.card}>
          <div className={styles.tutorHeader}>
            <div className={styles.avatar}>👤</div>
            <div className={styles.tutorInfo}>
              <h1>{tutor.user?.fullName}</h1>
              <p className={styles.rating}>⭐ {tutor.ratingAvg?.toFixed(1)} ({tutor.totalReviews} đánh giá)</p>
              <p>{tutor.university} · {tutor.major}</p>
              <p>Kinh nghiệm: {tutor.yearsExperience} năm</p>
              <p style={{color: '#1a73e8', fontWeight: 600}}>
                {tutor.hourlyRate?.toLocaleString('vi-VN')} VNĐ/h
              </p>
              <div className={styles.tags}>
                {tutor.subjects?.map(s => (
                  <span key={s.id} className={styles.tag}>{s.subjectName} - {s.gradeLevel}</span>
                ))}
              </div>
            </div>
          </div>
          {tutor.bio && (
            <div className={styles.description} style={{marginTop: '1.5rem'}}>
              <h3>Giới thiệu</h3>
              <p>{tutor.bio}</p>
            </div>
          )}
        </div>

        {tutor.certificates?.length > 0 && (
          <div className={styles.card}>
            <h3>Bằng cấp & Chứng chỉ</h3>
            {tutor.certificates.map(cert => (
              <div key={cert.id} style={{padding: '0.5rem 0', borderBottom: '1px solid #eee'}}>
                <strong>{cert.certificateName}</strong> - {cert.issuer}
                {cert.verified && <span style={{color: '#34a853', marginLeft: '0.5rem'}}>✓ Đã xác minh</span>}
              </div>
            ))}
          </div>
        )}

        {reviews.length > 0 && (
          <div className={styles.card}>
            <h3>Đánh giá từ học viên</h3>
            {reviews.map(review => (
              <div key={review.id} style={{padding: '1rem 0', borderBottom: '1px solid #eee'}}>
                <div style={{display: 'flex', justifyContent: 'space-between'}}>
                  <strong>{review.reviewer?.fullName}</strong>
                  <span style={{color: '#fbbc04'}}>{'⭐'.repeat(review.rating)}</span>
                </div>
                <p style={{color: '#666', marginTop: '0.3rem'}}>{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
