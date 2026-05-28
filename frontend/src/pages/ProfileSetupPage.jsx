import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import styles from './ProfileSetupPage.module.css';
import CertificateViewer from '../components/CertificateViewer';

export default function ProfileSetupPage() {
  const { user } = useSelector(s => s.auth);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    bio: '', educationLevel: 'BACHELOR', university: '', major: '',
    yearsExperience: 0, hourlyRate: '', teachingStyle: '',
    centerName: '', description: '', city: '', district: '', address: '',
    websiteUrl: '', licenseNumber: ''
  });
  const [certificates, setCertificates] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [newSubject, setNewSubject] = useState({ subjectName: '', gradeLevel: '' });
  const [newCert, setNewCert] = useState({ certificateName: '', issuer: '' });
  const [uploadingCert, setUploadingCert] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [accountStatus, setAccountStatus] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await api.get('/profile/me');
      const data = res.data.data;
      setAccountStatus(data.user?.status);
      if (data.tutorProfile) {
        setVerificationStatus(data.tutorProfile.verificationStatus);
        const p = data.tutorProfile;
        setProfileData(prev => ({
          ...prev,
          bio: p.bio || '',
          educationLevel: p.educationLevel || 'BACHELOR',
          university: p.university || '',
          major: p.major || '',
          yearsExperience: p.yearsExperience || 0,
          hourlyRate: p.hourlyRate || '',
          teachingStyle: p.teachingStyle || '',
        }));
        setCertificates(p.certificates || []);
        setSubjects(p.subjects || []);
      }
      if (data.providerProfile) {
        setVerificationStatus(data.providerProfile.verificationStatus);
        const p = data.providerProfile;
        setProfileData(prev => ({
          ...prev,
          centerName: p.centerName || '',
          description: p.description || '',
          city: p.city || '',
          district: p.district || '',
          address: p.address || '',
          websiteUrl: p.websiteUrl || '',
          licenseNumber: p.licenseNumber || '',
        }));
      }
    } catch (err) { console.error(err); }
  };

  const handleChange = (e) => {
    setProfileData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (user?.role === 'TUTOR') {
        await api.put('/profile/me/tutor', profileData);
      } else if (user?.role === 'PROVIDER') {
        await api.put('/profile/me/provider', profileData);
      }
      toast.success('Đã gửi hồ sơ — chờ admin xác minh');
      setVerificationStatus('PENDING');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally { setLoading(false); }
  };

  // ---- Subjects ----
  const handleAddSubject = async () => {
    if (!newSubject.subjectName.trim()) { toast.error('Nhập tên môn học'); return; }
    try {
      const res = await api.post('/tutors/me/subjects', newSubject);
      setSubjects(prev => [...prev, res.data.data]);
      setNewSubject({ subjectName: '', gradeLevel: '' });
      toast.success('Đã thêm môn học');
    } catch (err) { toast.error(err.response?.data?.message || 'Lỗi'); }
  };

  const handleDeleteSubject = async (id) => {
    try {
      await api.delete(`/tutors/me/subjects/${id}`);
      setSubjects(prev => prev.filter(s => s.id !== id));
      toast.success('Đã xóa môn học');
    } catch (err) { toast.error('Lỗi khi xóa'); }
  };

  // ---- Certificates ----
  const handleUploadCert = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!newCert.certificateName.trim()) {
      toast.error('Nhập tên chứng chỉ trước khi upload');
      fileInputRef.current.value = '';
      return;
    }

    setUploadingCert(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('certificateName', newCert.certificateName);
      formData.append('issuer', newCert.issuer || '');

      const res = await api.post('/tutors/me/certificates', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setCertificates(prev => [...prev, res.data.data]);
      setNewCert({ certificateName: '', issuer: '' });
      fileInputRef.current.value = '';
      toast.success('Upload chứng chỉ thành công!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload thất bại');
    } finally { setUploadingCert(false); }
  };

  const handleDeleteCert = async (id) => {
    try {
      await api.delete(`/tutors/me/certificates/${id}`);
      setCertificates(prev => prev.filter(c => c.id !== id));
      toast.success('Đã xóa chứng chỉ');
    } catch (err) { toast.error('Lỗi khi xóa'); }
  };

  if (user?.role === 'CLIENT' || user?.role === 'ADMIN') {
    navigate('/dashboard');
    return null;
  }

  const GRADE_LEVELS = ['Tiểu học', 'THCS', 'THPT', 'ĐH', 'Tất cả'];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>{user?.role === 'TUTOR' ? '🧑‍🏫 Hồ sơ Gia sư' : '🏫 Hồ sơ Trung tâm'}</h2>
        <button onClick={() => navigate('/dashboard')} className={styles.btnBack}>← Dashboard</button>
      </div>

      {accountStatus === 'PENDING_VERIFY' && (
        <div className={styles.statusBanner} data-type="account">
          ⏳ Tài khoản chờ admin phê duyệt
        </div>
      )}
      {verificationStatus === 'PENDING' && (
        <div className={styles.statusBanner} data-type="pending">
          📋 Hồ sơ đang chờ admin xác minh
        </div>
      )}
      {verificationStatus === 'VERIFIED' && (
        <div className={styles.statusBanner} data-type="verified">
          ✅ Hồ sơ đã được xác minh
        </div>
      )}
      {verificationStatus === 'REJECTED' && (
        <div className={styles.statusBanner} data-type="rejected">
          ❌ Hồ sơ bị từ chối — vui lòng cập nhật và lưu lại
        </div>
      )}

      {/* Tabs */}
      <div className={styles.tabs}>
        <button className={`${styles.tab} ${activeTab === 'basic' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('basic')}>📋 Thông tin cơ bản</button>
        {user?.role === 'TUTOR' && (
          <>
            <button className={`${styles.tab} ${activeTab === 'subjects' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('subjects')}>📚 Môn học ({subjects.length})</button>
            <button className={`${styles.tab} ${activeTab === 'certs' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('certs')}>🎓 Chứng chỉ ({certificates.length})</button>
          </>
        )}
      </div>

      {/* Tab: Basic Info */}
      {activeTab === 'basic' && (
        <div className={styles.card}>
          <form onSubmit={handleSaveProfile}>
            {user?.role === 'TUTOR' && (
              <>
                <div className={styles.field}>
                  <label>Giới thiệu bản thân *</label>
                  <textarea name="bio" rows={4} value={profileData.bio}
                    onChange={handleChange} placeholder="Kinh nghiệm, phương pháp dạy học..." required />
                </div>
                <div className={styles.row}>
                  <div className={styles.field}>
                    <label>Trình độ học vấn</label>
                    <select name="educationLevel" value={profileData.educationLevel} onChange={handleChange}>
                      <option value="HIGH_SCHOOL">THPT</option>
                      <option value="COLLEGE">Cao đẳng</option>
                      <option value="BACHELOR">Đại học</option>
                      <option value="MASTER">Thạc sĩ</option>
                      <option value="PHD">Tiến sĩ</option>
                    </select>
                  </div>
                  <div className={styles.field}>
                    <label>Số năm kinh nghiệm</label>
                    <input type="number" name="yearsExperience" min={0} max={50}
                      value={profileData.yearsExperience} onChange={handleChange} />
                  </div>
                </div>
                <div className={styles.row}>
                  <div className={styles.field}>
                    <label>Trường đại học</label>
                    <input name="university" value={profileData.university}
                      onChange={handleChange} placeholder="Đại học Bách Khoa Hà Nội" />
                  </div>
                  <div className={styles.field}>
                    <label>Chuyên ngành</label>
                    <input name="major" value={profileData.major}
                      onChange={handleChange} placeholder="Toán Ứng Dụng" />
                  </div>
                </div>
                <div className={styles.field}>
                  <label>Học phí (VNĐ/giờ) *</label>
                  <input type="number" name="hourlyRate" min={0}
                    value={profileData.hourlyRate} onChange={handleChange}
                    placeholder="150000" required />
                </div>
                <div className={styles.field}>
                  <label>Phong cách dạy học</label>
                  <textarea name="teachingStyle" rows={2} value={profileData.teachingStyle}
                    onChange={handleChange} placeholder="Dạy theo phương pháp trực quan..." />
                </div>
              </>
            )}

            {user?.role === 'PROVIDER' && (
              <>
                <div className={styles.field}>
                  <label>Tên trung tâm *</label>
                  <input name="centerName" value={profileData.centerName}
                    onChange={handleChange} placeholder="Trung Tâm Gia Sư ABC" required />
                </div>
                <div className={styles.field}>
                  <label>Mô tả trung tâm</label>
                  <textarea name="description" rows={3} value={profileData.description}
                    onChange={handleChange} placeholder="Giới thiệu về trung tâm..." />
                </div>
                <div className={styles.row}>
                  <div className={styles.field}>
                    <label>Thành phố *</label>
                    <input name="city" value={profileData.city}
                      onChange={handleChange} placeholder="Hà Nội" required />
                  </div>
                  <div className={styles.field}>
                    <label>Quận/Huyện</label>
                    <input name="district" value={profileData.district}
                      onChange={handleChange} placeholder="Đống Đa" />
                  </div>
                </div>
                <div className={styles.field}>
                  <label>Địa chỉ</label>
                  <input name="address" value={profileData.address}
                    onChange={handleChange} placeholder="123 Đường Láng" />
                </div>
                <div className={styles.row}>
                  <div className={styles.field}>
                    <label>Website</label>
                    <input name="websiteUrl" value={profileData.websiteUrl}
                      onChange={handleChange} placeholder="https://trungtam.vn" />
                  </div>
                  <div className={styles.field}>
                    <label>Số giấy phép</label>
                    <input name="licenseNumber" value={profileData.licenseNumber}
                      onChange={handleChange} placeholder="GP-2024-001" />
                  </div>
                </div>
              </>
            )}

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
      )}

      {/* Tab: Subjects */}
      {activeTab === 'subjects' && user?.role === 'TUTOR' && (
        <div className={styles.card}>
          <h3>Môn học giảng dạy</h3>

          {/* Add new subject */}
          <div className={styles.addRow}>
            <input
              placeholder="Tên môn học (VD: Toán)"
              value={newSubject.subjectName}
              onChange={e => setNewSubject(p => ({ ...p, subjectName: e.target.value }))}
              className={styles.addInput}
            />
            <select
              value={newSubject.gradeLevel}
              onChange={e => setNewSubject(p => ({ ...p, gradeLevel: e.target.value }))}
              className={styles.addSelect}
            >
              <option value="">-- Cấp học --</option>
              {GRADE_LEVELS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            <button onClick={handleAddSubject} className={styles.btnAdd}>+ Thêm</button>
          </div>

          {/* Subject list */}
          {subjects.length === 0 ? (
            <p className={styles.empty}>Chưa có môn học nào. Thêm môn học để gia sư xuất hiện trong tìm kiếm.</p>
          ) : (
            <div className={styles.tagList}>
              {subjects.map(s => (
                <div key={s.id} className={styles.tagItem}>
                  <span>{s.subjectName}{s.gradeLevel ? ` - ${s.gradeLevel}` : ''}</span>
                  <button onClick={() => handleDeleteSubject(s.id)} className={styles.btnRemove}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Certificates */}
      {activeTab === 'certs' && user?.role === 'TUTOR' && (
        <div className={styles.card}>
          <h3>Bằng cấp & Chứng chỉ</h3>
          <p className={styles.hint}>Upload bằng cấp, chứng chỉ để được admin xác minh (JPG, PNG, PDF — tối đa 10MB)</p>

          {/* Upload form */}
          <div className={styles.uploadBox}>
            <div className={styles.row}>
              <div className={styles.field}>
                <label>Tên chứng chỉ / bằng cấp *</label>
                <input
                  placeholder="VD: Bằng Cử nhân Toán, IELTS 7.5..."
                  value={newCert.certificateName}
                  onChange={e => setNewCert(p => ({ ...p, certificateName: e.target.value }))}
                />
              </div>
              <div className={styles.field}>
                <label>Nơi cấp</label>
                <input
                  placeholder="VD: Đại học Bách Khoa, British Council..."
                  value={newCert.issuer}
                  onChange={e => setNewCert(p => ({ ...p, issuer: e.target.value }))}
                />
              </div>
            </div>
            <div className={styles.fileUploadArea}>
              <input
                type="file"
                ref={fileInputRef}
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleUploadCert}
                style={{ display: 'none' }}
                id="certFile"
              />
              <label htmlFor="certFile" className={`${styles.btnUpload} ${uploadingCert ? styles.uploading : ''}`}>
                {uploadingCert ? '⏳ Đang upload...' : '📎 Chọn file & Upload'}
              </label>
              <span className={styles.fileHint}>JPG, PNG hoặc PDF · Tối đa 10MB</span>
            </div>
          </div>

          {/* Certificate list */}
          {certificates.length === 0 ? (
            <p className={styles.empty}>Chưa có chứng chỉ nào. Upload để tăng độ tin cậy với phụ huynh.</p>
          ) : (
            <div className={styles.certList}>
              {certificates.map(cert => (
                <CertificateViewer
                  key={cert.id}
                  cert={cert}
                  canDelete={true}
                  onDelete={handleDeleteCert}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
