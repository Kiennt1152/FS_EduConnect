import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import styles from './SearchPage.module.css';

export default function TutorSearchPage() {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ subject: '', minRate: '', maxRate: '' });

  useEffect(() => { fetchTutors(); }, []);

  const fetchTutors = async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await api.get('/tutors/search', { params });
      setTutors(data.data.content || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>
        <h3>🔍 Bộ lọc gia sư</h3>
        <div className={styles.filterGroup}>
          <label>Môn học</label>
          <input value={filters.subject} onChange={e => setFilters({...filters, subject: e.target.value})} placeholder="Toán, Lý, Anh..." />
        </div>
        <div className={styles.filterGroup}>
          <label>Học phí tối thiểu (VNĐ/h)</label>
          <input type="number" value={filters.minRate} onChange={e => setFilters({...filters, minRate: e.target.value})} placeholder="50000" />
        </div>
        <div className={styles.filterGroup}>
          <label>Học phí tối đa (VNĐ/h)</label>
          <input type="number" value={filters.maxRate} onChange={e => setFilters({...filters, maxRate: e.target.value})} placeholder="500000" />
        </div>
        <button className={styles.btnSearch} onClick={fetchTutors}>Tìm kiếm</button>
        <button className={styles.btnReset} onClick={() => setFilters({ subject:'', minRate:'', maxRate:'' })}>Xóa bộ lọc</button>
      </aside>

      <div className={styles.results}>
        <div className={styles.resultsHeader}>
          <h2>Danh sách gia sư</h2>
          <span>{tutors.length} kết quả</span>
        </div>
        {loading ? (
          <div className={styles.loading}>⏳ Đang tải...</div>
        ) : tutors.length === 0 ? (
          <div className={styles.empty}>Không tìm thấy gia sư phù hợp</div>
        ) : (
          <div className={styles.grid}>
            {tutors.map(tutor => (
              <Link to={`/tutors/${tutor.id}`} key={tutor.id} className={styles.card}>
                <div className={styles.tutorCard}>
                  <div className={styles.avatar}>👤</div>
                  <div className={styles.tutorInfo}>
                    <h3>{tutor.user?.fullName}</h3>
                    <p className={styles.rating}>
                      ⭐ {tutor.ratingAvg?.toFixed(1) || '0.0'} ({tutor.totalReviews || 0} đánh giá)
                    </p>
                    <p style={{fontSize:'0.82rem',color:'#666'}}>{tutor.university}</p>
                    <p className={styles.rate}>{tutor.hourlyRate?.toLocaleString('vi-VN')} VNĐ/h</p>
                    <div className={styles.tags}>
                      {tutor.subjects?.slice(0,3).map(s => (
                        <span key={s.id} className={styles.tag}>{s.subjectName}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
