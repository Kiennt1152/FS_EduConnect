import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register as registerUser, clearError } from '../store/authSlice';
import toast from 'react-hot-toast';
import styles from './AuthPage.module.css';

const schema = yup.object({
  fullName: yup.string().required('Bắt buộc'),
  email: yup.string().email('Email không hợp lệ').required('Bắt buộc'),
  phone: yup.string().required('Bắt buộc'),
  password: yup.string().min(8, 'Tối thiểu 8 ký tự').required('Bắt buộc'),
  role: yup.string().oneOf(['TUTOR','CLIENT','PROVIDER'], 'Chọn vai trò').required('Bắt buộc'),
});

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, token } = useSelector(s => s.auth);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: yupResolver(schema) });

  useEffect(() => {
    if (token) navigate('/dashboard');
    return () => dispatch(clearError());
  }, [token, navigate, dispatch]);

  const onSubmit = async (data) => {
    const result = await dispatch(registerUser(data));
    if (registerUser.fulfilled.match(result)) {
      const role = result.payload?.user?.role;
      if (role === 'TUTOR' || role === 'PROVIDER') {
        toast.success('Đăng ký thành công! Hoàn thiện hồ sơ và chờ admin phê duyệt.');
        navigate('/profile/setup');
      } else {
        toast.success('Đăng ký thành công! Cập nhật hồ sơ và chờ admin phê duyệt.');
        navigate('/profile/basic');
      }
    } else {
      toast.error(result.payload);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.logo}>🎓</div>
        <h2>Tạo tài khoản EduConnect</h2>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className={styles.field}>
            <label>Họ và tên</label>
            <input {...register('fullName')} placeholder="Nguyễn Văn A" />
            {errors.fullName && <span className={styles.error}>{errors.fullName.message}</span>}
          </div>
          <div className={styles.field}>
            <label>Email</label>
            <input type="email" {...register('email')} placeholder="email@example.com" />
            {errors.email && <span className={styles.error}>{errors.email.message}</span>}
          </div>
          <div className={styles.field}>
            <label>Số điện thoại</label>
            <input {...register('phone')} placeholder="0912345678" />
            {errors.phone && <span className={styles.error}>{errors.phone.message}</span>}
          </div>
          <div className={styles.field}>
            <label>Mật khẩu</label>
            <input type="password" {...register('password')} placeholder="Tối thiểu 8 ký tự" />
            {errors.password && <span className={styles.error}>{errors.password.message}</span>}
          </div>
          <div className={styles.field}>
            <label>Vai trò</label>
            <select {...register('role')}>
              <option value="">-- Chọn vai trò --</option>
              <option value="TUTOR">🧑‍🏫 Gia sư</option>
              <option value="CLIENT">👨‍👩‍👧 Phụ huynh / Học sinh</option>
              <option value="PROVIDER">🏫 Trung tâm gia sư</option>
            </select>
            {errors.role && <span className={styles.error}>{errors.role.message}</span>}
          </div>
          <button type="submit" className={styles.btnSubmit} disabled={loading}>
            {loading ? 'Đang đăng ký...' : 'Đăng ký'}
          </button>
        </form>
        <p className={styles.switchLink}>
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}
