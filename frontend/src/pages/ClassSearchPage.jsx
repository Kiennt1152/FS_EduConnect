import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import styles from './SearchPage.module.css';

export default function ClassSearchPage() {
  const [searchParams] = useSearchParams();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState({
    subject: searchParams.get('subject') || '',
    city: '', district: '', gradeLevel: '', mode: '',
  });

  useEffect(() => { fetchClasses(0); }, []);

  const fetchClasses = async (p = 0) => {
    setLoading(true);
    setError('');
    try {
      const params = { ...filters, page: p, size: 12 };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await api.get('/classes/search', { params });
      setClasses(data.data?.content || []);
      setTotalPages(data.data?.totalPages || 0);
      setTotalElements(data.data?.totalElements ?? data.data?.content?.length ?? 0);
      setPage(p);
    } catch (err) {
      console.error(err);
      setClasses([]);
      setTotalElements(0);
      setError('Không tải được danh sách lớp. Thử xóa đăng nhập cũ (Đăng xuất) và tải lại trang.');
    } finally {
      setLoading(false);
    }
  };

  const modeLabel = { ONLINE: 'Online', OFFLINE: 'Offline', BOTH: 'Cả hai' };

  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>
        <h3>🔍 Bộ lọc</h3>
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
            <option value="BOTH">Cả hai</option>
          </select>
        </div>
        <button className={styles.btnSearch} onClick={() => fetchClasses(0)}>Tìm kiếm</button>
        <button className={styles.btnReset} onClick={() => {
          setFilters({ subject:'',city:'',district:'',gradeLevel:'',mode:'' });
          fetchClasses(0);
        }}>Xóa bộ lọc</button>
      </aside>

      <div className={styles.results}>
        <div className={styles.resultsHeader}>
          <h2>Danh sách lớp học</h2>
          <span>{totalElements} kết quả</span>
        </div>
        {error && <div className={styles.empty}>{error}</div>}
        {loading ? (
          <div className={styles.loading}>⏳ Đang tải...</div>
        ) : !error && classes.length === 0 ? (
          <div className={styles.empty}>Không tìm thấy lớp học phù hợp</div>
        ) : (
          <>
            <div className={styles.grid}>
              {classes.map(cls => (
                <Link to={`/classes/${cls.id}`} key={cls.id} className={styles.card}>
                  <div className={styles.cardTop}>
                    <span className={styles.subject}>{cls.subject}</span>
                    <span className={`${styles.modeBadge} ${styles[cls.teachingMode?.toLowerCase()]}`}>
                      {modeLabel[cls.teachingMode] || cls.teachingMode}
                    </span>
                  </div>
                  <h3>{cls.title}</h3>
                  {cls.city && <p className={styles.location}>📍 {cls.district ? `${cls.district}, ` : ''}{cls.city}</p>}
                  <p className={styles.grade}>📚 {cls.gradeLevel || 'Tất cả cấp'}</p>
                  <p className={styles.schedule}>📅 {cls.sessionsPerWeek} buổi/tuần · {cls.sessionDurationMinutes} phút</p>
                  <div className={styles.cardFee}>
                    <strong>{cls.tuitionFee?.toLocaleString('vi-VN')} VNĐ</strong>
                    <span>/{cls.feeType === 'PER_MONTH' ? 'tháng' : 'buổi'}</span>
                  </div>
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
