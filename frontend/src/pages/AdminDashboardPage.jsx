import React, { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import styles from './AdminDashboardPage.module.css';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [pendingTutors, setPendingTutors] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [statsRes, tutorsRes, logsRes] = await Promise.allSettled([
        api.get('/admin/analytics'),
        api.get('/admin/tutors/pending'),
        api.get('/admin/audit-logs'),
      ]);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data.data);
      if (tutorsRes.status === 'fulfilled') setPendingTutors(tutorsRes.value.data.data || []);
      if (logsRes.status === 'fulfilled') setAuditLogs(logsRes.value.data.data.content || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleVerify = async (tutorId, status) => {
    try {
      await api.patch(`/admin/tutors/${tutorId}/verify`, { status });
      toast.success(status === 'VERIFIED' ? '✅ Đã xác minh gia sư' : '❌ Đã từ chối');
      setPendingTutors(prev => prev.filter(t => t.id !== tutorId));
    } catch { toast.error('Có lỗi xảy ra'); }
  };

  if (loading) return <div className={styles.loading}>⏳ Đang tải...</div>;

  const STAT_CARDS = stats ? [
    { label: 'Tổng người dùng', value: stats.totalUsers, icon: '👥', color: '#1a73e8' },
    { label: 'Gia sư', value: stats.totalTutors, icon: '🧑‍🏫', color: '#34a853' },
    { label: 'Phụ huynh', value: stats.totalClients, icon: '👨‍👩‍👧', color: '#f59e0b' },
    { label: 'Trung tâm', value: stats.totalProviders, icon: '🏫', color: '#8b5cf6' },
    { label: 'Tổng lớp học', value: stats.totalClasses, icon: '📚', color: '#06b6d4' },
    { label: 'Lớp đang mở', value: stats.openClasses, icon: '🟢', color: '#34a853' },
    { label: 'Gia sư đã xác minh', value: stats.verifiedTutors, icon: '✅', color: '#34a853' },
    { label: 'Chờ xác minh', value: stats.pendingTutors, icon: '⏳', color: '#f59e0b' },
  ] : [];

  return (
    <div className={styles.container}>
      <div className={styles.pageHeader}>
        <h2>⚙️ Quản trị hệ thống</h2>
        <button onClick={loadAll} className={styles.btnRefresh}>🔄 Làm mới</button>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        {[
          { key: 'overview', label: '📊 Tổng quan' },
          { key: 'tutors', label: `✅ Xác minh gia sư (${pendingTutors.length})` },
          { key: 'logs', label: '📋 Audit Log' },
        ].map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`${styles.tab} ${activeTab === t.key ? styles.activeTab : ''}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <div>
          <div className={styles.statsGrid}>
            {STAT_CARDS.map((s, i) => (
              <div key={i} className={styles.statCard} style={{ borderTop: `3px solid ${s.color}` }}>
                <div className={styles.statIcon}>{s.icon}</div>
                <div>
                  <p>{s.label}</p>
                  <h3 style={{ color: s.color }}>{s.value?.toLocaleString()}</h3>
                </div>
              </div>
            ))}
          </div>

          {stats && (
            <div className={styles.escrowSection}>
              <h3>💰 Thống kê Escrow</h3>
              <div className={styles.escrowGrid}>
                <div className={styles.escrowCard}>
                  <p>Đang giữ (HELD)</p>
                  <h3>{Number(stats.totalEscrowHeld)?.toLocaleString('vi-VN')} VNĐ</h3>
                </div>
                <div className={styles.escrowCard}>
                  <p>Đã giải ngân (RELEASED)</p>
                  <h3>{Number(stats.totalEscrowReleased)?.toLocaleString('vi-VN')} VNĐ</h3>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Pending Tutors */}
      {activeTab === 'tutors' && (
        <div className={styles.section}>
          <h3>Gia sư chờ xác minh</h3>
          {pendingTutors.length === 0 ? (
            <div className={styles.empty}>✅ Không có gia sư nào chờ xác minh</div>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Họ tên</th>
                    <th>Email</th>
                    <th>Trường</th>
                    <th>Chuyên ngành</th>
                    <th>Kinh nghiệm</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingTutors.map(t => (
                    <tr key={t.id}>
                      <td><strong>{t.user?.fullName}</strong></td>
                      <td>{t.user?.email}</td>
                      <td>{t.university || '—'}</td>
                      <td>{t.major || '—'}</td>
                      <td>{t.yearsExperience} năm</td>
                      <td>
                        <div className={styles.actionBtns}>
                          <button onClick={() => handleVerify(t.id, 'VERIFIED')} className={styles.btnVerify}>✓ Xác minh</button>
                          <button onClick={() => handleVerify(t.id, 'REJECTED')} className={styles.btnReject}>✗ Từ chối</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Audit Logs */}
      {activeTab === 'logs' && (
        <div className={styles.section}>
          <h3>Nhật ký hoạt động hệ thống</h3>
          {auditLogs.length === 0 ? (
            <div className={styles.empty}>Chưa có log nào</div>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Thời gian</th>
                    <th>Người dùng</th>
                    <th>Hành động</th>
                    <th>Đối tượng</th>
                    <th>IP</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map(log => (
                    <tr key={log.id}>
                      <td style={{ whiteSpace: 'nowrap', fontSize: '0.8rem' }}>
                        {log.createdAt ? new Date(log.createdAt).toLocaleString('vi-VN') : '—'}
                      </td>
                      <td>{log.user?.email || 'System'}</td>
                      <td><span className={styles.actionTag}>{log.action}</span></td>
                      <td>{log.entityType} #{log.entityId}</td>
                      <td style={{ color: '#888', fontSize: '0.82rem' }}>{log.ipAddress}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
