import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import styles from './SearchPage.module.css';

const VERIFY_BADGE = {
  VERIFIED:   { label: '✓ Đã xác minh', color: '#34a853', bg: '#e6f4ea' },
  PENDING:    { label: '⏳ Chờ xác minh', color: '#f59e0b', bg: '#fef7e0' },
  UNVERIFIED: { label: '○ Chưa xác minh', color: '#9ca3af', bg: '#f3f4f6' },
  REJECTED:   { label: '✗ Từ chối', color: '#ef4444', bg: '#fce8e6' },
};

export default function TutorSearchPage() {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalElements, setTotalElements] = useState(0);
  const [filters, setFilters] = useState({ subject: '', minRate: '', maxRate: '' });

  useEffect(() => { fetchTutors(); }, []);

  const fetchTutors = async (overrideFilters) => {
    setLoading(true);
    try {
      const f = overrideFilters ?? filters;
      const params = { ...f, size: 20 };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await api.get('/tutors/search', { params });
      setTutors(data.data.content || []);
      setTotalElements(data.data.totalElements || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>
        <h3>🔍 Bộ lọc gia sư</h3>
        <div className={styles.filterGroup}>
          <label>Môn học</label>
          <input
            value={filters.subject}
            onChange={e => setFilters({ ...filters, subject: e.target.value })}
            placeholder="Toán, Lý, Anh..."
          />
        </div>
        <div className={styles.filterGroup}>
          <label>Học phí tối thiểu (VNĐ/h)</label>
          <input
            type="number"
            value={filters.minRate}
            onChange={e => setFilters({ ...filters, minRate: e.target.value })}
            placeholder="50000"
          />
        </div>
        <div className={styles.filterGroup}>
          <label>Học phí tối đa (VNĐ/h)</label>
          <input
            type="number"
            value={filters.maxRate}
            onChange={e => setFilters({ ...filters, maxRate: e.target.value })}
            placeholder="500000"
          />
        </div>
        <button className={styles.btnSearch} onClick={fetchTutors}>Tìm kiếm</button>
        <button
          className={styles.btnReset}
          onClick={() => {
            const empty = { subject: '', minRate: '', maxRate: '' };
            setFilters(empty);
            fetchTutors(empty);
          }}
        >
          Xóa bộ lọc
        </button>
      </aside>

      <div className={styles.results}>
        <div className={styles.resultsHeader}>
          <h2>Danh sách gia sư</h2>
          <span>{totalElements} kết quả</span>
        </div>

        {loading ? (
          <div className={styles.loading}>⏳ Đang tải...</div>
        ) : tutors.length === 0 ? (
          <div className={styles.empty}>Không tìm thấy gia sư phù hợp</div>
        ) : (
          <div className={styles.grid}>
            {tutors.map(tutor => {
              const badge = VERIFY_BADGE[tutor.verificationStatus] || VERIFY_BADGE.UNVERIFIED;
              return (
                <Link to={`/tutors/${tutor.id}`} key={tutor.id} className={styles.card}>
                  <div className={styles.tutorCard}>
                    <div className={styles.avatar}>👤</div>
                    <div className={styles.tutorInfo}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h3>{tutor.user?.fullName}</h3>
                        <span style={{
                          fontSize: '0.72rem', padding: '0.15rem 0.5rem',
                          borderRadius: '4px', background: badge.bg, color: badge.color,
                          whiteSpace: 'nowrap', marginLeft: '0.4rem'
                        }}>
                          {badge.label}
                        </span>
                      </div>

                      {tutor.ratingAvg > 0 ? (
                        <p className={styles.rating}>
                          ⭐ {tutor.ratingAvg?.toFixed(1)} ({tutor.totalReviews || 0} đánh giá)
                        </p>
                      ) : (
                        <p style={{ fontSize: '0.82rem', color: '#aaa' }}>Chưa có đánh giá</p>
                      )}

                      {tutor.university && (
                        <p style={{ fontSize: '0.82rem', color: '#666' }}>{tutor.university}</p>
                      )}

                      {tutor.hourlyRate ? (
                        <p className={styles.rate}>
                          {tutor.hourlyRate?.toLocaleString('vi-VN')} VNĐ/h
                        </p>
                      ) : (
                        <p style={{ fontSize: '0.82rem', color: '#aaa' }}>Chưa cập nhật học phí</p>
                      )}

                      {tutor.subjects?.length > 0 ? (
                        <div className={styles.tags}>
                          {tutor.subjects.slice(0, 3).map(s => (
                            <span key={s.id} className={styles.tag}>{s.subjectName}</span>
                          ))}
                        </div>
                      ) : (
                        <p style={{ fontSize: '0.78rem', color: '#bbb', marginTop: '0.3rem' }}>
                          Chưa cập nhật môn học
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
