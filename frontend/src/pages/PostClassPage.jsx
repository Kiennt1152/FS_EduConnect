import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import styles from './FormPage.module.css';

const schema = yup.object({
  title: yup.string().required('Tiêu đề không được để trống'),
  subject: yup.string().required('Môn học không được để trống'),
  tuitionFee: yup.number().typeError('Phải là số').positive('Phải lớn hơn 0').required('Bắt buộc'),
});

export default function PostClassPage() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { teachingMode: 'BOTH', feeType: 'PER_MONTH', sessionsPerWeek: 2, sessionDurationMinutes: 90 }
  });

  const onSubmit = async (data) => {
    try {
      const payload = { ...data };
      if (payload.startDate) {
        const d = String(payload.startDate).trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) {
          delete payload.startDate;
        } else {
          payload.startDate = d;
        }
      } else {
        delete payload.startDate;
      }
      payload.sessionsPerWeek = Number(payload.sessionsPerWeek) || 2;
      payload.sessionDurationMinutes = Number(payload.sessionDurationMinutes) || 90;
      const res = await api.post('/classes', payload);
      toast.success('Đăng lớp thành công!');
      navigate(`/classes/${res.data.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2>📝 Đăng lớp học mới</h2>
        <form onSubmit={handleSubmit(onSubmit)}>

          <div className={styles.field}>
            <label>Tiêu đề lớp học *</label>
            <input {...register('title')} placeholder="VD: Cần gia sư Toán lớp 12 tại Hà Nội" />
            {errors.title && <span className={styles.error}>{errors.title.message}</span>}
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label>Môn học *</label>
              <input {...register('subject')} placeholder="Toán, Lý, Anh..." />
              {errors.subject && <span className={styles.error}>{errors.subject.message}</span>}
            </div>
            <div className={styles.field}>
              <label>Cấp học</label>
              <select {...register('gradeLevel')}>
                <option value="">-- Chọn --</option>
                <option value="Tiểu học">Tiểu học</option>
                <option value="THCS">THCS</option>
                <option value="THPT">THPT</option>
                <option value="ĐH">Đại học</option>
              </select>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label>Hình thức dạy</label>
              <select {...register('teachingMode')}>
                <option value="BOTH">Cả hai (Online & Offline)</option>
                <option value="ONLINE">Online</option>
                <option value="OFFLINE">Offline (Tại nhà)</option>
              </select>
            </div>
            <div className={styles.field}>
              <label>Loại học phí</label>
              <select {...register('feeType')}>
                <option value="PER_MONTH">Theo tháng</option>
                <option value="PER_SESSION">Theo buổi</option>
              </select>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label>Học phí (VNĐ) *</label>
              <input type="number" {...register('tuitionFee')} placeholder="1500000" />
              {errors.tuitionFee && <span className={styles.error}>{errors.tuitionFee.message}</span>}
            </div>
            <div className={styles.field}>
              <label>Ngày bắt đầu</label>
              <input type="date" {...register('startDate')} />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label>Số buổi/tuần</label>
              <input type="number" {...register('sessionsPerWeek')} min={1} max={7} />
            </div>
            <div className={styles.field}>
              <label>Thời lượng (phút/buổi)</label>
              <input type="number" {...register('sessionDurationMinutes')} min={30} />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label>Thành phố</label>
              <input {...register('city')} placeholder="Hà Nội" />
            </div>
            <div className={styles.field}>
              <label>Quận/Huyện</label>
              <input {...register('district')} placeholder="Đống Đa" />
            </div>
          </div>

          <div className={styles.field}>
            <label>Địa chỉ cụ thể</label>
            <input {...register('address')} placeholder="123 Đường Láng, Đống Đa" />
          </div>

          <div className={styles.field}>
            <label>Mô tả yêu cầu</label>
            <textarea {...register('description')} rows={4}
              placeholder="Yêu cầu về gia sư, lịch học mong muốn, ghi chú thêm..." />
          </div>

          <button type="submit" className={styles.btnSubmit} disabled={isSubmitting}>
            {isSubmitting ? '⏳ Đang đăng...' : '🚀 Đăng lớp học'}
          </button>
        </form>
      </div>
    </div>
  );
}
