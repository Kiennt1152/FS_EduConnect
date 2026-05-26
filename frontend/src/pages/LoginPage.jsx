import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { login, clearError } from '../store/authSlice';
import toast from 'react-hot-toast';
import styles from './AuthPage.module.css';

const schema = yup.object({
  email: yup.string().email('Email không hợp lệ').required('Bắt buộc'),
  password: yup.string().required('Bắt buộc'),
});

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, token } = useSelector(s => s.auth);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: yupResolver(schema) });

  useEffect(() => {
    if (token) navigate('/dashboard');
    return () => dispatch(clearError());
  }, [token, navigate, dispatch]);

  const onSubmit = async (data) => {
    const result = await dispatch(login(data));
    if (login.fulfilled.match(result)) {
      toast.success('Đăng nhập thành công!');
      navigate('/dashboard');
    } else {
      toast.error(result.payload);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.logo}>🎓</div>
        <h2>Đăng nhập EduConnect</h2>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className={styles.field}>
            <label>Email</label>
            <input type="email" {...register('email')} placeholder="email@example.com" />
            {errors.email && <span className={styles.error}>{errors.email.message}</span>}
          </div>
          <div className={styles.field}>
            <label>Mật khẩu</label>
            <input type="password" {...register('password')} placeholder="••••••••" />
            {errors.password && <span className={styles.error}>{errors.password.message}</span>}
          </div>
          <button type="submit" className={styles.btnSubmit} disabled={loading}>
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>
        <p className={styles.switchLink}>
          Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
        </p>
        <div className={styles.demoAccounts}>
          <p>Tài khoản demo (pass: Admin@123)</p>
          <div className={styles.demoGrid}>
            <span>admin@educonnect.vn → Admin</span>
            <span>tutor1@test.com → Gia sư</span>
            <span>client1@test.com → Phụ huynh</span>
            <span>provider1@test.com → Trung tâm</span>
          </div>
        </div>
      </div>
    </div>
  );
}
