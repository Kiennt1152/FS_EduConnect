import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './HomePage.module.css';

export default function HomePage() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/classes?subject=${encodeURIComponent(query)}`);
  };

  return (
    <div className={styles.container}>
      <section className={styles.hero}>
        <h1>Kết nối gia sư uy tín</h1>
        <p>Tìm gia sư phù hợp hoặc đăng lớp học ngay hôm nay</p>
        <form onSubmit={handleSearch} className={styles.searchBar}>
          <input
            type="text"
            placeholder="Tìm theo môn học (Toán, Lý, Anh...)"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <button type="submit">Tìm kiếm</button>
        </form>
      </section>

      <section className={styles.features}>
        <div className={styles.featureCard}>
          <span>✅</span>
          <h3>Gia sư xác minh</h3>
          <p>Hồ sơ được kiểm duyệt bởi đội ngũ EduConnect</p>
        </div>
        <div className={styles.featureCard}>
          <span>🔒</span>
          <h3>Thanh toán bảo đảm</h3>
          <p>Hệ thống Escrow bảo vệ cả gia sư và phụ huynh</p>
        </div>
        <div className={styles.featureCard}>
          <span>⭐</span>
          <h3>Đánh giá minh bạch</h3>
          <p>Hệ thống review sau mỗi khóa học</p>
        </div>
        <div className={styles.featureCard}>
          <span>💬</span>
          <h3>Chat trực tiếp</h3>
          <p>Trao đổi nhanh chóng qua hệ thống nhắn tin nội bộ</p>
        </div>
      </section>
    </div>
  );
}
