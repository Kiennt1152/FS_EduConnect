import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styles from './HomePage.module.css';

const SUBJECTS = ['Toán', 'Vật Lý', 'Hóa Học', 'Tiếng Anh', 'Ngữ Văn', 'Lịch Sử', 'Tin Học'];

export default function HomePage() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/classes?subject=${encodeURIComponent(query)}`);
  };

  return (
    <div className={styles.container}>
      {/* Hero */}
      <section className={styles.hero}>
        <h1>Kết nối gia sư uy tín</h1>
        <p>Nền tảng tìm gia sư & quản lý lớp học hàng đầu Việt Nam</p>
        <form onSubmit={handleSearch} className={styles.searchBar}>
          <input
            type="text"
            placeholder="Tìm theo môn học (Toán, Lý, Anh...)"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <button type="submit">🔍 Tìm kiếm</button>
        </form>
        <div className={styles.quickSubjects}>
          {SUBJECTS.map(s => (
            <button key={s} onClick={() => navigate(`/classes?subject=${s}`)} className={styles.subjectTag}>
              {s}
            </button>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className={styles.features}>
        {[
          { icon: '✅', title: 'Gia sư xác minh', desc: 'Hồ sơ được kiểm duyệt bằng cấp & chứng chỉ' },
          { icon: '🔒', title: 'Thanh toán Escrow', desc: 'Tiền được giữ an toàn, giải ngân khi lớp thành công' },
          { icon: '⭐', title: 'Đánh giá minh bạch', desc: 'Review thực từ học viên sau mỗi khóa học' },
          { icon: '💬', title: 'Chat trực tiếp', desc: 'Nhắn tin nội bộ giữa gia sư và phụ huynh' },
          { icon: '🤖', title: 'AI Chatbot', desc: 'Hỗ trợ tư vấn 24/7 tự động' },
          { icon: '📊', title: 'Quản lý toàn diện', desc: 'Dashboard theo dõi lớp học & giao dịch' },
        ].map((f, i) => (
          <div key={i} className={styles.featureCard}>
            <span>{f.icon}</span>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </div>
        ))}
      </section>

      {/* CTA */}
      <section className={styles.cta}>
        <div className={styles.ctaCard}>
          <h2>Bạn là gia sư?</h2>
          <p>Đăng ký hồ sơ, nhận lớp phù hợp và được bảo vệ tài chính</p>
          <Link to="/register" className={styles.ctaBtn}>Đăng ký làm gia sư</Link>
        </div>
        <div className={styles.ctaCard}>
          <h2>Tìm gia sư cho con?</h2>
          <p>Tìm gia sư đã xác minh, đánh giá và thanh toán an toàn</p>
          <Link to="/tutors" className={styles.ctaBtn}>Tìm gia sư ngay</Link>
        </div>
      </section>
    </div>
  );
}
