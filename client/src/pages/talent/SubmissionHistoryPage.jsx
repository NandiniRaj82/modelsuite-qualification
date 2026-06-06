import { useEffect, useState } from 'react';
import TalentSidebar from '../../components/talent/TalentSidebar';
import { fetchMySubmissionHistory } from '../../api/talent';

/* ── Icons ── */
const IconClock = () => (
  <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="10" cy="10" r="8"/>
    <path d="M10 6v4l3 2"/>
  </svg>
);

const IconFile = () => (
  <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V6l-4-4z"/>
    <path d="M14 2v4h-4"/>
  </svg>
);

const IconEmpty = () => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#4B5563' }}>
    <rect x="8" y="6" width="32" height="36" rx="4"/>
    <path d="M16 18h16M16 26h10M16 34h12" />
    <circle cx="36" cy="38" r="8" fill="#0D0D0D" stroke="currentColor"/>
    <path d="M33.5 38h5M36 35.5v5" style={{ stroke: '#4B5563' }}/>
  </svg>
);

/* ── Status badge color map ── */
const statusConfig = {
  Pending:  { label: 'Pending',  className: 'status-badge-Submitted', dotColor: '#60A5FA' },
  Approved: { label: 'Approved', className: 'status-badge-Approved',  dotColor: '#34D399' },
  Rejected: { label: 'Rejected', className: 'status-badge-Rejected',  dotColor: '#F87171' },
};

/* ── Date formatter ── */
const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const formatTime = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

const SubmissionHistoryPage = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await fetchMySubmissionHistory();
        setSubmissions(data);
      } catch {
        setError('Failed to load submission history');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="flex min-h-screen" style={{ background: '#050505' }}>
      <TalentSidebar />

      <main className="ml-[220px] flex-1 px-8 py-8" style={{ maxWidth: 'calc(100vw - 220px)' }}>

        {/* Header */}
        <div className="mb-7 page-section">
          <h1 className="text-[22px] font-semibold tracking-tight"
            style={{ color: '#F0F0F0', fontFamily: 'Poppins, sans-serif' }}>
            Submission History
          </h1>
          <p className="mt-0.5 text-[13px]" style={{ color: '#6B7280' }}>
            View your past submissions and their review status.
          </p>
        </div>

        {error && (
          <p className="text-[13px] mb-4 px-4 py-3 rounded-lg"
            style={{ color: '#F87171', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            {error}
          </p>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="timeline-loading-spinner" />
          </div>
        )}

        {/* Empty State */}
        {!loading && submissions.length === 0 && !error && (
          <div className="flex flex-col items-center justify-center py-20 page-section"
            style={{ animation: 'fadeSlideIn 0.4s cubic-bezier(0.16,1,0.3,1) both' }}>
            <IconEmpty />
            <p className="mt-4 text-[15px] font-semibold" style={{ color: '#E5E2E1' }}>
              No submissions yet
            </p>
            <p className="mt-1 text-[13px]" style={{ color: '#6B7280' }}>
              Your submission history will appear here once you complete and submit tasks.
            </p>
          </div>
        )}

        {/* Timeline */}
        {!loading && submissions.length > 0 && (
          <div className="timeline-container page-section">
            {submissions.map((sub, idx) => {
              const config = statusConfig[sub.reviewStatus] || statusConfig.Pending;

              return (
                <div key={sub._id} className="timeline-item"
                  style={{ animationDelay: `${0.08 * idx}s` }}>

                  {/* Timeline dot */}
                  <div className="timeline-dot" style={{ background: config.dotColor, boxShadow: `0 0 10px ${config.dotColor}40` }} />

                  {/* Card */}
                  <div className="timeline-card">
                    {/* Top row: task title + status */}
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <h3 className="text-[14px] font-semibold leading-snug"
                        style={{ color: '#E5E2E1', fontFamily: 'Inter, sans-serif' }}>
                        {sub.taskId?.title || 'Deleted Task'}
                      </h3>
                      <span className={`${config.className} text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap`}>
                        {config.label}
                      </span>
                    </div>

                    {/* Metadata row */}
                    <div className="flex items-center gap-4 mb-2">
                      <span className="flex items-center gap-1.5 text-[12px]" style={{ color: '#6B7280' }}>
                        <IconClock />
                        {formatDate(sub.createdAt)} at {formatTime(sub.createdAt)}
                      </span>
                      {sub.taskId?.dueDate && (
                        <span className="text-[12px]" style={{ color: '#4B5563' }}>
                          Due: {formatDate(sub.taskId.dueDate)}
                        </span>
                      )}
                    </div>

                    {/* Notes */}
                    {sub.notes && (
                      <p className="text-[13px] leading-relaxed mt-2 mb-1"
                        style={{ color: '#9CA3AF' }}>
                        {sub.notes}
                      </p>
                    )}

                    {/* File link */}
                    {sub.fileUrl && (
                      <a href={sub.fileUrl} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 mt-2 text-[12px] font-medium timeline-file-link">
                        <IconFile />
                        View Attachment
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default SubmissionHistoryPage;
