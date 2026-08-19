import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  setPage: (page: number) => void;
}

export function Pagination({ page, totalPages, setPage }: PaginationProps) {
  if (totalPages <= 1) return null;

  const renderDots = () => {
    let start = Math.max(1, page - 2);
    let end = Math.min(totalPages, page + 2);

    if (totalPages > 5) {
      if (page <= 3) {
        end = 5;
      } else if (page >= totalPages - 2) {
        start = totalPages - 4;
      }
    } else {
      start = 1;
      end = totalPages;
    }

    const dots = [];
    if (start > 1) {
      dots.push(
        <div key="start-indicator" style={{ display: 'flex', alignItems: 'center', color: 'var(--gold)' }}>
          <MoreHorizontal size={16} />
        </div>
      );
    }

    for (let p = start; p <= end; p++) {
      const isActive = p === page;
      dots.push(
        <button
          key={p}
          onClick={() => setPage(p)}
          style={{
            width: isActive ? 16 : 12, 
            height: isActive ? 16 : 12, 
            borderRadius: '50%',
            backgroundColor: isActive ? 'var(--border)' : 'var(--border)',
            border: isActive ? '3px solid var(--gold)' : 'none',
            padding: 0, 
            cursor: 'pointer',
            transition: 'all 0.2s',
            outline: 'none'
          }}
          aria-label={`Page ${p}`}
        />
      );
    }

    if (end < totalPages) {
      dots.push(
        <div key="end-indicator" style={{ display: 'flex', alignItems: 'center', color: 'var(--gold)' }}>
          <MoreHorizontal size={16} />
        </div>
      );
    }

    return dots;
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, marginTop: 24 }}>
      <button 
        onClick={() => setPage(Math.max(1, page - 1))} 
        disabled={page === 1}
        style={{ 
          width: 44, 
          height: 44, 
          borderRadius: 14, 
          backgroundColor: 'var(--gold)', 
          color: '#fff', 
          border: 'none', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          cursor: page === 1 ? 'not-allowed' : 'pointer',
          opacity: page === 1 ? 0.5 : 1,
          transition: 'all 0.2s'
        }}
        aria-label="Précédent"
      >
        <ChevronLeft size={24} strokeWidth={2.5} />
      </button>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        {renderDots()}
      </div>

      <button 
        onClick={() => setPage(Math.min(totalPages, page + 1))} 
        disabled={page === totalPages}
        style={{ 
          width: 44, 
          height: 44, 
          borderRadius: 14, 
          backgroundColor: 'var(--gold)', 
          color: '#fff', 
          border: 'none', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          cursor: page === totalPages ? 'not-allowed' : 'pointer',
          opacity: page === totalPages ? 0.5 : 1,
          transition: 'all 0.2s'
        }}
        aria-label="Suivant"
      >
        <ChevronRight size={24} strokeWidth={2.5} />
      </button>
    </div>
  );
}
