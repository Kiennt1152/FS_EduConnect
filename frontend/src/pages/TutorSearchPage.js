import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import styles from './SearchPage.module.css';

export default function TutorSearchPage() {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ subject: '', minRate: '', maxRate: '' });

  const fetchTutors = async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await api.get('/tutors/search', { params });
      setTutors(data.data.content);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTutors(); }, []);

  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>
        <h3>Bộ lọc gia sư</h3>
        <div className={styles.filterGroup}>
          <label>Môn học</label>
          <input value={filters.subject} onChange={e => setFilters({...filters, subject: e.target.value})} placeholder="Toán, Lý..." />
        </div>
        <div className={styles.filterGroup}>
          <label>Học phí tối thiểu (VNĐ/h)</label>
          <input type="number" value={filters.minRate} onChange={e => setFilters({...filters, minRate: e.target.value})} />
        </div>
        <div className={styles.filterGroup}>
          <label>Học phí tối đa (VNĐ/h)</label>
          <input type="number" value={filters.maxRate} onChange={e => setFilters({...filters, maxRate: e.target.value})} />
        </div>
        <button className={styles.btnSearch} onClick={fetchTutors}>Tìm kiếm</button>
      </aside>

      <div className={styles.results}>
        <h2>Danh sách gia sư ({tutors.length} kết quả)</h2>
        {loading ? <p>Đang tải...</p> : (
          <div className={styles.grid}>
            {tutors.map(tutor => (
              <Link to={`/tutors/${tutor.id}`} key={tutor.id} className={styles.card}>
                <div className={styles.tutorCard}>
                  <div className={styles.avatar}>👤</div>
                  <div className={styles.tutorInfo}>
                    <h3>{tutor.user?.fullName}</h3>
                    <p className={styles.rating}>⭐ {tutor.ratingAvg?.toFixed(1)} ({tutor.totalReviews} đánh giá)</p>
                    <p>{tutor.university} - {tutor.major}</p>
                    <p className={styles.rate}>
                      {tutor.hourlyRate?.toLocaleString('vi-VN')} VNĐ/h
                    </p>
                    <p>{tutor.subjects?.map(s => s.subjectName).join(', ')}</p>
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
