import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import styles from './ProfileSetupPage.module.css';

export default function ClientProfilePage() {
  const { user } = useSelector(s => s.auth);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [accountStatus, setAccountStatus] = useState(user?.status || null);
  const [basic, setBasic] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    avatarUrl: user?.avatarUrl || '',
  });

  useEffect(() => {
    api.get('/profile/me')
      .then(res => {
        const data = res.data.data;
        setAccountStatus(data.user?.status);
        setBasic({
          fullName: data.user?.fullName || '',
          phone: data.user?.phone || '',
          avatarUrl: data.user?.avatarUrl || '',
        });
      })
      .catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    if (!basic.fullName.trim()) {
      toast.error('Vui lòng nhập họ tên');
      return;
    }
    setLoading(true);
    try {
      await api.put('/profile/me/basic', {
        fullName: basic.fullName,
        phone: basic.phone,
        avatarUrl: basic.avatarUrl,
      });
      toast.success('Đã cập nhật hồ sơ');
      const res = await api.get('/profile/me');
      setAccountStatus(res.data.data.user?.status);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>👨‍👩‍👧 Hồ sơ phụ huynh / học sinh</h2>
        <button onClick={() => navigate('/dashboard')} className={styles.btnBack}>← Dashboard</button>
      </div>

      {accountStatus === 'PENDING_VERIFY' && (
        <div className={styles.statusBanner} data-type="account">
          ⏳ Tài khoản chờ admin phê duyệt
        </div>
      )}

      <div className={styles.card}>
        <form onSubmit={save}>
          <div className={styles.field}>
            <label>Họ và tên *</label>
            <input
              value={basic.fullName}
              onChange={e => setBasic({ ...basic, fullName: e.target.value })}
              placeholder="Nguyễn Văn A"
              required
            />
          </div>

          <div className={styles.field}>
            <label>Số điện thoại</label>
            <input
              value={basic.phone}
              onChange={e => setBasic({ ...basic, phone: e.target.value })}
              placeholder="09xxxxxxxx"
            />
          </div>

          <div className={styles.field}>
            <label>Avatar URL</label>
            <input
              value={basic.avatarUrl}
              onChange={e => setBasic({ ...basic, avatarUrl: e.target.value })}
              placeholder="https://..."
            />
          </div>

          <div className={styles.btnRow}>
            <button type="submit" className={styles.btnSave} disabled={loading}>
              {loading ? '⏳ Đang lưu...' : '💾 Lưu hồ sơ'}
            </button>
            <button type="button" onClick={() => navigate('/dashboard')} className={styles.btnCancel}>
              Hủy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

