import React, { useState } from 'react';
import styles from './CertificateViewer.module.css';

/**
 * Hiển thị thumbnail chứng chỉ + modal xem full
 */
export default function CertificateViewer({
  cert, onDelete, canDelete = false, canVerify = false, onVerify, onReject,
}) {
  const [showModal, setShowModal] = useState(false);

  const isPdf = cert.fileUrl?.toLowerCase().endsWith('.pdf');
  const hasFile = !!cert.fileUrl;

  // URL đầy đủ để load ảnh
  const fileUrl = cert.fileUrl
    ? (cert.fileUrl.startsWith('http') ? cert.fileUrl : cert.fileUrl)
    : null;

  return (
    <>
      <div className={styles.certItem}>
        {/* Thumbnail */}
        <div
          className={styles.thumbnail}
          onClick={() => hasFile && setShowModal(true)}
          title={hasFile ? 'Click để xem' : 'Chưa có file'}
          style={{ cursor: hasFile ? 'pointer' : 'default' }}
        >
          {!hasFile ? (
            <span className={styles.noFile}>📄</span>
          ) : isPdf ? (
            <div className={styles.pdfThumb}>
              <span>📄</span>
              <small>PDF</small>
            </div>
          ) : (
            <img
              src={fileUrl}
              alt={cert.certificateName}
              className={styles.thumbImg}
              onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
            />
          )}
          {/* Fallback nếu ảnh lỗi */}
          <div className={styles.imgFallback} style={{ display: 'none' }}>
            <span>🖼️</span>
          </div>
          {hasFile && <div className={styles.viewOverlay}>👁 Xem</div>}
        </div>

        {/* Info */}
        <div className={styles.certInfo}>
          <strong>{cert.certificateName}</strong>
          {cert.issuer && <span className={styles.issuer}>{cert.issuer}</span>}
          <div className={styles.certStatus}>
            {cert.verified
              ? <span className={styles.verified}>✓ Đã xác minh</span>
              : <span className={styles.pending}>⏳ Chờ xác minh</span>
            }
          </div>
        </div>

        {/* Actions */}
        <div className={styles.certActions}>
          {hasFile && (
            <button onClick={() => setShowModal(true)} className={styles.btnView}>
              👁 Xem
            </button>
          )}
          {canVerify && !cert.verified && onVerify && (
            <button type="button" onClick={() => onVerify(cert.id)} className={styles.btnVerify}>
              ✓ Xác minh
            </button>
          )}
          {canVerify && !cert.verified && onReject && (
            <button type="button" onClick={() => onReject(cert.id)} className={styles.btnReject}>
              ✗ Từ chối
            </button>
          )}
          {canDelete && onDelete && (
            <button onClick={() => onDelete(cert.id)} className={styles.btnDelete}>
              🗑 Xóa
            </button>
          )}
        </div>
      </div>

      {/* Modal xem full */}
      {showModal && hasFile && (
        <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3>{cert.certificateName}</h3>
              <button onClick={() => setShowModal(false)} className={styles.btnClose}>✕</button>
            </div>
            <div className={styles.modalBody}>
              {isPdf ? (
                <iframe
                  src={fileUrl}
                  title={cert.certificateName}
                  className={styles.pdfViewer}
                />
              ) : (
                <img
                  src={fileUrl}
                  alt={cert.certificateName}
                  className={styles.fullImg}
                />
              )}
            </div>
            <div className={styles.modalFooter}>
              {cert.issuer && <span>Cấp bởi: <strong>{cert.issuer}</strong></span>}
              <a href={fileUrl} target="_blank" rel="noreferrer" className={styles.btnDownload}>
                ⬇ Tải xuống
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
