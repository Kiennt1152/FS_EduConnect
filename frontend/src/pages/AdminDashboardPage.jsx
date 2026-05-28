import React, { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import CertificateViewer from '../components/CertificateViewer';
import styles from './AdminDashboardPage.module.css';

const VERIFY_LABEL = {
  UNVERIFIED: 'Chưa gửi',
  PENDING: 'Chờ xác minh',
  VERIFIED: 'Đã xác minh',
  REJECTED: 'Bị từ chối',
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [pendingTutors, setPendingTutors] = useState([]);
  const [pendingProviders, setPendingProviders] = useState([]);
  const [pendingCertificates, setPendingCertificates] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('certificates');
  const [loading, setLoading] = useState(true);
  const [expandedTutor, setExpandedTutor] = useState(null);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, tutorsRes, providersRes, certsRes, logsRes] = await Promise.allSettled([
        api.get('/admin/analytics'),
        api.get('/admin/users/pending'),
        api.get('/admin/tutors/pending'),
        api.get('/admin/providers/pending'),
        api.get('/admin/certificates/pending'),
        api.get('/admin/audit-logs'),
      ]);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data.data);
      if (usersRes.status === 'fulfilled') setPendingUsers(usersRes.value.data.data || []);
      if (tutorsRes.status === 'fulfilled') setPendingTutors(tutorsRes.value.data.data || []);
      if (providersRes.status === 'fulfilled') setPendingProviders(providersRes.value.data.data || []);
      if (certsRes.status === 'fulfilled') setPendingCertificates(certsRes.value.data.data || []);
      if (logsRes.status === 'fulfilled') setAuditLogs(logsRes.value.data.data.content || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleVerifyUser = async (userId, status) => {
    try {
      await api.patch(`/admin/users/${userId}/verify`, { status });
      toast.success(status === 'ACTIVE' ? '✅ Đã phê duyệt tài khoản' : '❌ Đã từ chối tài khoản');
      setPendingUsers(prev => prev.filter(u => u.id !== userId));
      loadAll();
    } catch { toast.error('Có lỗi xảy ra'); }
  };

  const handleVerifyTutor = async (tutorId, status) => {
    try {
      await api.patch(`/admin/tutors/${tutorId}/verify`, { status });
      toast.success(status === 'VERIFIED' ? '✅ Đã xác minh gia sư' : '❌ Đã từ chối hồ sơ');
      setPendingTutors(prev => prev.filter(t => t.id !== tutorId));
      loadAll();
    } catch { toast.error('Có lỗi xảy ra'); }
  };

  const handleVerifyCertificate = async (certId, verified) => {
    try {
      await api.patch(`/admin/certificates/${certId}/verify`, { verified });
      toast.success(verified ? '✅ Đã xác minh chứng chỉ' : '❌ Đã từ chối chứng chỉ');
      setPendingCertificates(prev => prev.filter(c => c.id !== certId));
      loadAll();
    } catch { toast.error('Có lỗi xảy ra'); }
  };

  const handleVerifyProvider = async (providerId, status) => {
    try {
      await api.patch(`/admin/providers/${providerId}/verify`, { status });
      toast.success(status === 'VERIFIED' ? '✅ Đã xác minh trung tâm' : '❌ Đã từ chối hồ sơ');
      setPendingProviders(prev => prev.filter(p => p.id !== providerId));
      loadAll();
    } catch { toast.error('Có lỗi xảy ra'); }
  };

  const roleLabel = { TUTOR: 'Gia sư', CLIENT: 'Phụ huynh', PROVIDER: 'Trung tâm', ADMIN: 'Admin' };

  if (loading) return <div className={styles.loading}>⏳ Đang tải...</div>;

  const STAT_CARDS = stats ? [
    { label: 'Tổng người dùng', value: stats.totalUsers, icon: '👥', color: '#1a73e8' },
    { label: 'TK chờ duyệt', value: stats.pendingUsers, icon: '🆕', color: '#f59e0b' },
    { label: 'CC chờ XM', value: stats.pendingCertificates, icon: '🎓', color: '#f59e0b' },
    { label: 'Gia sư chờ XM', value: stats.pendingTutors, icon: '⏳', color: '#f59e0b' },
    { label: 'TT chờ XM', value: stats.pendingProviders, icon: '🏫', color: '#8b5cf6' },
    { label: 'Gia sư đã XM', value: stats.verifiedTutors, icon: '✅', color: '#34a853' },
    { label: 'Tổng lớp học', value: stats.totalClasses, icon: '📚', color: '#06b6d4' },
  ] : [];

  const tabs = [
    { key: 'certificates', label: `🎓 Chứng chỉ (${pendingCertificates.length})` },
    { key: 'accounts', label: `🆕 Tài khoản mới (${pendingUsers.length})` },
    { key: 'tutors', label: `🧑‍🏫 Hồ sơ gia sư (${pendingTutors.length})` },
    { key: 'providers', label: `🏫 Hồ sơ trung tâm (${pendingProviders.length})` },
    { key: 'overview', label: '📊 Tổng quan' },
    { key: 'logs', label: '📋 Audit Log' },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.pageHeader}>
        <h2>⚙️ Quản trị & Xác minh</h2>
        <button onClick={loadAll} className={styles.btnRefresh}>🔄 Làm mới</button>
      </div>

      <div className={styles.tabs}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`${styles.tab} ${activeTab === t.key ? styles.activeTab : ''}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Chứng chỉ chờ xác minh */}
      {activeTab === 'certificates' && (
        <div className={styles.section}>
          <h3>Chứng chỉ / bằng cấp chờ xác minh</h3>
          <p className={styles.hint}>
            Xem file, xác minh hoặc từ chối từng chứng chỉ.
            Sau khi duyệt hết chứng chỉ (và hồ sơ có bio + học phí), gia sư tự hiện trên trang Tìm gia sư.
          </p>
          {pendingCertificates.length === 0 ? (
            <div className={styles.empty}>✅ Không có chứng chỉ chờ xác minh</div>
          ) : (
            <div className={styles.certListAdmin}>
              {pendingCertificates.map(cert => (
                <div key={cert.id} className={styles.certAdminRow}>
                  <div className={styles.certAdminMeta}>
                    <strong>{cert.tutorName}</strong>
                    <span className={styles.meta}>{cert.tutorEmail}</span>
                    {cert.tutorVerificationStatus && (
                      <span className={styles.meta}>
                        Hồ sơ: {VERIFY_LABEL[cert.tutorVerificationStatus] || cert.tutorVerificationStatus}
                      </span>
                    )}
                  </div>
                  <CertificateViewer
                    cert={cert}
                    canVerify
                    onVerify={(id) => handleVerifyCertificate(id, true)}
                    onReject={(id) => handleVerifyCertificate(id, false)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tài khoản mới */}
      {activeTab === 'accounts' && (
        <div className={styles.section}>
          <h3>Tài khoản đăng ký chờ phê duyệt</h3>
          <p className={styles.hint}>Phê duyệt trước khi người dùng dùng đầy đủ tính năng (gia sư / trung tâm).</p>
          {pendingUsers.length === 0 ? (
            <div className={styles.empty}>✅ Không có tài khoản chờ duyệt</div>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Họ tên</th>
                    <th>Email</th>
                    <th>SĐT</th>
                    <th>Vai trò</th>
                    <th>Đăng ký</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingUsers.map(u => (
                    <tr key={u.id}>
                      <td><strong>{u.fullName}</strong></td>
                      <td>{u.email}</td>
                      <td>{u.phone || '—'}</td>
                      <td>{roleLabel[u.role] || u.role}</td>
                      <td style={{ fontSize: '0.8rem' }}>
                        {u.createdAt ? new Date(u.createdAt).toLocaleString('vi-VN') : '—'}
                      </td>
                      <td>
                        <div className={styles.actionBtns}>
                          <button onClick={() => handleVerifyUser(u.id, 'ACTIVE')} className={styles.btnVerify}>
                            ✓ Phê duyệt
                          </button>
                          <button onClick={() => handleVerifyUser(u.id, 'INACTIVE')} className={styles.btnReject}>
                            ✗ Từ chối
                          </button>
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

      {/* Gia sư */}
      {activeTab === 'tutors' && (
        <div className={styles.section}>
          <h3>Hồ sơ gia sư chờ xác minh</h3>
          <p className={styles.hint}>
            Bao gồm hồ sơ chờ duyệt và gia sư còn chứng chỉ chưa xác minh.
            Khi tất cả chứng chỉ đã duyệt (và hồ sơ đủ thông tin), hệ thống tự xác minh hồ sơ → hiện trên Tìm gia sư.
          </p>
          {pendingTutors.length === 0 ? (
            <div className={styles.empty}>✅ Không có hồ sơ gia sư chờ xác minh</div>
          ) : (
            <div className={styles.cardList}>
              {pendingTutors.map(t => (
                <div key={t.id} className={styles.reviewCard}>
                  <div className={styles.reviewHeader}>
                    <div>
                      <h4>{t.user?.fullName}</h4>
                      <p className={styles.meta}>{t.user?.email} · {t.user?.phone}</p>
                      <p className={styles.meta}>
                        TK: <span className={styles.badgePending}>{t.user?.status}</span>
                        · Hồ sơ: {VERIFY_LABEL[t.verificationStatus]}
                      </p>
                    </div>
                    <div className={styles.actionBtns}>
                      <button onClick={() => handleVerifyTutor(t.id, 'VERIFIED')} className={styles.btnVerify}>
                        ✓ Xác minh
                      </button>
                      <button onClick={() => handleVerifyTutor(t.id, 'REJECTED')} className={styles.btnReject}>
                        ✗ Từ chối
                      </button>
                    </div>
                  </div>
                  <div className={styles.reviewBody}>
                    <p><strong>Trường:</strong> {t.university || '—'} · <strong>Chuyên ngành:</strong> {t.major || '—'}</p>
                    <p><strong>Kinh nghiệm:</strong> {t.yearsExperience ?? 0} năm · <strong>Học phí:</strong> {t.hourlyRate?.toLocaleString('vi-VN')} VNĐ/giờ</p>
                    <p><strong>Giới thiệu:</strong> {t.bio || '—'}</p>
                  </div>
                  {(t.certificates?.length > 0) && (
                    <div className={styles.certSection}>
                      <button
                        type="button"
                        className={styles.linkBtn}
                        onClick={() => setExpandedTutor(expandedTutor === t.id ? null : t.id)}
                      >
                        🎓 Chứng chỉ ({t.certificates.length}) {expandedTutor === t.id ? '▲' : '▼'}
                      </button>
                      {expandedTutor === t.id && (
                        <div className={styles.certGrid}>
                          {t.certificates.map(cert => (
                            <CertificateViewer
                              key={cert.id}
                              cert={cert}
                              canVerify={!cert.verified}
                              onVerify={(id) => handleVerifyCertificate(id, true)}
                              onReject={(id) => handleVerifyCertificate(id, false)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Trung tâm */}
      {activeTab === 'providers' && (
        <div className={styles.section}>
          <h3>Hồ sơ trung tâm chờ xác minh</h3>
          {pendingProviders.length === 0 ? (
            <div className={styles.empty}>✅ Không có trung tâm chờ xác minh</div>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Tên trung tâm</th>
                    <th>Liên hệ</th>
                    <th>Địa chỉ</th>
                    <th>Giấy phép</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingProviders.map(p => (
                    <tr key={p.id}>
                      <td>
                        <strong>{p.centerName}</strong>
                        <p className={styles.descSmall}>{p.description?.slice(0, 80)}{(p.description?.length > 80) ? '…' : ''}</p>
                      </td>
                      <td>
                        {p.user?.fullName}<br />
                        <span style={{ color: '#888', fontSize: '0.82rem' }}>{p.user?.email}</span>
                      </td>
                      <td>{[p.address, p.district, p.city].filter(Boolean).join(', ') || '—'}</td>
                      <td>{p.licenseNumber || '—'}</td>
                      <td>
                        <div className={styles.actionBtns}>
                          <button onClick={() => handleVerifyProvider(p.id, 'VERIFIED')} className={styles.btnVerify}>
                            ✓ Xác minh
                          </button>
                          <button onClick={() => handleVerifyProvider(p.id, 'REJECTED')} className={styles.btnReject}>
                            ✗ Từ chối
                          </button>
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

      {/* Logs */}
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
