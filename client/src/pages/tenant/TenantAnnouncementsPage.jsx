import React, { useCallback, useEffect, useState } from 'react';
import { Megaphone, Pin } from 'lucide-react';
import { api } from '../../services/api';
import { EmptyState, ErrorState, LoadingState } from '../../components/common';
import { formatDateID } from '../../utils/formatters';

const TenantAnnouncementsPage = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAnnouncements();
      setAnnouncements(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  if (loading) return <LoadingState message="Memuat pengumuman..." />;
  if (error) return <ErrorState message={error} onRetry={fetchAnnouncements} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Pengumuman Kos</h2>
          <p className="page-subtitle">Informasi resmi dari pemilik dan pengelola kos.</p>
        </div>
      </div>

      {announcements.length === 0 ? (
        <EmptyState icon={Megaphone} title="Belum Ada Pengumuman" />
      ) : (
        <div className="two-col-grid">
          {announcements.map((item) => (
            <article key={item._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                {item.isPinned && <Pin size={15} className="text-primary" />}
                {item.title}
              </h3>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>{item.content}</p>
              <div className="text-muted" style={{ fontSize: '0.78rem', marginTop: 'auto' }}>
                Dipublikasikan {formatDateID(item.publishedAt)}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default TenantAnnouncementsPage;
