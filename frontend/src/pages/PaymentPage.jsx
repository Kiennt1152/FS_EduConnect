import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import styles from './PaymentPage.module.css';

export default function PaymentPage() {
  const [wallet, setWallet] = useState(null);
  const [history, setHistory] = useState([]);
  const [withdraws, setWithdraws] = useState([]);
  const [amount, setAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [bankInfo, setBankInfo] = useState({
    bankName: '',
    bankAccount: '',
    accountHolder: '',
  });
  const [loading, setLoading] = useState(false);
  const [qrOrder, setQrOrder] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [walletRes, historyRes, withdrawRes] = await Promise.all([
        api.get('/wallet/me'),
        api.get('/payment/history'),
        api.get('/payment/withdraw/history'),
      ]);
      setWallet(walletRes.data.data);
      setHistory(historyRes.data.data.content || []);
      setWithdraws(withdrawRes.data.data.content || []);
    } catch (err) { console.error(err); }
  };

  // RÚT TIỀN
  const handleWithdraw = async () => {
    const val = parseFloat(withdrawAmount);
    if (!val || val < 50000) {
      toast.error('Số tiền rút tối thiểu 50,000 VNĐ');
      return;
    }
    if (!bankInfo.bankName.trim() || !bankInfo.bankAccount.trim() || !bankInfo.accountHolder.trim()) {
      toast.error('Vui lòng nhập đầy đủ thông tin ngân hàng');
      return;
    }
    setLoading(true);
    try {
      await api.post('/payment/withdraw', {
        amount: val,
        bankName: bankInfo.bankName,
        bankAccount: bankInfo.bankAccount,
        accountHolder: bankInfo.accountHolder,
      });
      toast.success('Đã gửi yêu cầu rút tiền');
      setWithdrawAmount('');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  // Tạo lệnh PayOS (lấy QR code)
  const handleCreatePayOS = async () => {
    const val = parseFloat(amount);
    if (!val || val < 10000) {
      toast.error('Số tiền tối thiểu 10,000 VNĐ');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/payment/top-up', {
        amount: val,
        description: 'Nạp tiền EduConnect'
      });
      setQrOrder(data.data);
      toast.success('Đã tạo lệnh thanh toán');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  const QUICK_AMOUNTS = [50000, 100000, 200000, 500000, 1000000];

  const statusLabel = (s) => ({
    PENDING: { text: 'Chờ TT', color: '#f59e0b' },
    PAID:    { text: 'Thành công', color: '#10b981' },
    CANCELLED: { text: 'Đã hủy', color: '#ef4444' },
    EXPIRED: { text: 'Hết hạn', color: '#6b7280' },
  }[s] || { text: s, color: '#666' });

  return (
    <div className={styles.container}>
      {/* Wallet card */}
      <div className={styles.walletCard}>
        <div className={styles.walletLeft}>
          <p>Số dư ví của bạn</p>
          <h2>{wallet?.balance?.toLocaleString('vi-VN') || 0} <span>VNĐ</span></h2>
        </div>
        <div className={styles.walletIcon}>💰</div>
      </div>

      <div className={styles.grid}>
        {/* Nạp tiền */}
        <div className={styles.card}>
          <h3>Nạp tiền vào ví</h3>

          <div className={styles.quickAmounts}>
            {QUICK_AMOUNTS.map(a => (
              <button
                key={a}
                className={`${styles.quickBtn} ${amount == a ? styles.selected : ''}`}
                onClick={() => setAmount(String(a))}
              >
                {a.toLocaleString('vi-VN')}đ
              </button>
            ))}
          </div>

          <div className={styles.inputGroup}>
            <label>Hoặc nhập số tiền (VNĐ)</label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="Nhập số tiền..."
              min="10000"
            />
          </div>

          <div className={styles.btnGroup}>
            <button
              className={styles.btnPayOS}
              onClick={handleCreatePayOS}
              disabled={loading}
            >
              📱 Thanh toán PayOS/VietQR
            </button>
          </div>

          {/* QR Code hiển thị sau khi tạo lệnh PayOS */}
          {qrOrder && (
            <div className={styles.qrBox}>
              <p>Quét mã QR để thanh toán</p>
              <img src={qrOrder.payosQrCode} alt="QR Code" className={styles.qrImg} />
              <p className={styles.orderCode}>Mã đơn: <strong>{qrOrder.orderCode}</strong></p>
              <a href={qrOrder.payosCheckoutUrl} target="_blank" rel="noreferrer" className={styles.payLink}>
                Hoặc click để thanh toán →
              </a>
              <button className={styles.btnClose} onClick={() => { setQrOrder(null); loadData(); }}>
                Đã thanh toán / Đóng
              </button>
            </div>
          )}
        </div>

        {/* Lịch sử giao dịch + Rút tiền */}
        <div className={styles.card}>
          <h3>Lịch sử giao dịch</h3>
          {history.length === 0 ? (
            <p className={styles.empty}>Chưa có giao dịch nạp tiền nào</p>
          ) : (
            <div className={styles.historyList}>
              {history.map(tx => {
                const s = statusLabel(tx.status);
                return (
                  <div key={tx.id} className={styles.historyItem}>
                    <div className={styles.historyLeft}>
                      <strong>{tx.amount?.toLocaleString('vi-VN')} VNĐ</strong>
                      <span>{tx.description}</span>
                      <span className={styles.date}>
                        {new Date(tx.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                    <span className={styles.status} style={{ color: s.color }}>
                      {s.text}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <h3 style={{ marginTop: '1.5rem' }}>Rút tiền về ngân hàng</h3>
          <div className={styles.inputGroup}>
            <label>Số tiền muốn rút (VNĐ)</label>
            <input
              type="number"
              value={withdrawAmount}
              onChange={e => setWithdrawAmount(e.target.value)}
              placeholder="Tối thiểu 50,000"
              min="50000"
            />
          </div>
          <div className={styles.inputGroupRow}>
            <div className={styles.inputCol}>
              <label>Ngân hàng</label>
              <input
                value={bankInfo.bankName}
                onChange={e => setBankInfo({ ...bankInfo, bankName: e.target.value })}
                placeholder="VD: Vietcombank"
              />
            </div>
            <div className={styles.inputCol}>
              <label>Số tài khoản</label>
              <input
                value={bankInfo.bankAccount}
                onChange={e => setBankInfo({ ...bankInfo, bankAccount: e.target.value })}
                placeholder="Nhập số tài khoản"
              />
            </div>
          </div>
          <div className={styles.inputGroup}>
            <label>Tên chủ tài khoản</label>
            <input
              value={bankInfo.accountHolder}
              onChange={e => setBankInfo({ ...bankInfo, accountHolder: e.target.value })}
              placeholder="Viết hoa không dấu"
            />
          </div>
          <button
            className={styles.btnWithdraw}
            onClick={handleWithdraw}
            disabled={loading}
          >
            💸 Gửi yêu cầu rút tiền
          </button>

          {withdraws.length > 0 && (
            <div className={styles.withdrawList}>
              <h4>Yêu cầu rút tiền gần đây</h4>
              {withdraws.map(w => (
                <div key={w.id} className={styles.historyItem}>
                  <div className={styles.historyLeft}>
                    <strong>{w.amount?.toLocaleString('vi-VN')} VNĐ</strong>
                    <span>{w.bankName} • {w.bankAccount}</span>
                    <span className={styles.date}>
                      {w.createdAt ? new Date(w.createdAt).toLocaleDateString('vi-VN') : ''}
                    </span>
                  </div>
                  <span className={styles.status}>
                    {w.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
