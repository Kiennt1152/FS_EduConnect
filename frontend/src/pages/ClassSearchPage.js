import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import styles from './SearchPage.module.css';

export default function ClassSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(0);

  const [filters, setFilters] = useState({
    subject: searchParams.get('subject') || '',
    city: '',
    district: '',
    gradeLevel: '',
    mode: '',
  });

  const fetchClasses = async (p = 0) => {
    setLoading(true);
    try {
      const params = { ...filters, page: p, size: 10 };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await api.get('/classes/search', { params });
      setClasses(data.data.content);
      setTotalPages(data.data.totalPages);
      setPage(p);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchClasses(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchClasses(0);
  };

  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>
        <h3>Bộ lọc</h3>
        <form onSubmit={handleSearch}>
          <div className={styles.filterGroup}>
            <label>Môn học</label>
            <input value={filters.subject} onChange={e => setFilters({...filters, subject: e.target.value})} placeholder="Toán, Lý, Anh..." />
          </div>
          <div className={styles.filterGroup}>
            <label>Thành phố</label>
            <input value={filters.city} onChange={e => setFilters({...filters, city: e.target.value})} placeholder="Hà Nội, TP.HCM..." />
          </div>
          <div className={styles.filterGroup}>
            <label>Quận/Huyện</label>
            <input value={filters.district} onChange={e => setFilters({...filters, district: e.target.value})} />
          </div>
          <div className={styles.filterGroup}>
            <label>Cấp học</label>
            <select value={filters.gradeLevel} onChange={e => setFilters({...filters, gradeLevel: e.target.value})}>
              <option value="">Tất cả</option>
              <option value="THCS">THCS</option>
              <option value="THPT">THPT</option>
              <option value="ĐH">Đại học</option>
            </select>
          </div>
          <div className={styles.filterGroup}>
            <label>Hình thức</label>
            <select value={filters.mode} onChange={e => setFilters({...filters, mode: e.target.value})}>
              <option value="">Tất cả</option>
              <option value="ONLINE">Online</option>
              <option value="OFFLINE">Offline</option>
            </select>
          </div>
          <button type="submit" className={styles.btnSearch}>Tìm kiếm</button>
        </form>
      </aside>

      <div className={styles.results}>
        <h2>Danh sách lớp học ({classes.length} kết quả)</h2>
        {loading ? <p>Đang tải...</p> : (
          <>
            <div className={styles.grid}>
              {classes.map(cls => (
                <Link to={`/classes/${cls.id}`} key={cls.id} className={styles.card}>
                  <div className={styles.cardHeader}>
                    <span className={styles.subject}>{cls.subject}</span>
                    <span className={`${styles.mode} ${styles[cls.teachingMode?.toLowerCase()]}`}>
                      {cls.teachingMode}
                    </span>
                  </div>
                  <h3>{cls.title}</h3>
                  <p className={styles.location}>📍 {cls.district}, {cls.city}</p>
                  <p className={styles.fee}>
                    💰 {cls.tuitionFee?.toLocaleString('vi-VN')} VNĐ/{cls.feeType === 'PER_MONTH' ? 'tháng' : 'buổi'}
                  </p>
                  <p className={styles.grade}>Cấp: {cls.gradeLevel}</p>
                </Link>
              ))}
            </div>
            {totalPages > 1 && (
              <div className={styles.pagination}>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button key={i} onClick={() => fetchClasses(i)}
                    className={i === page ? styles.activePage : ''}>
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
