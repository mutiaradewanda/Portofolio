import { useEffect, useRef } from 'react';

export default function ProjectModal({ project, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!project) return undefined;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-project-title"
      >
        <div className="modal-header">
          <div>
            <p className="modal-meta">
              {project.code} / {project.category} / {project.year}
            </p>
            <h3 id="modal-project-title" className="modal-title">
              {project.title}
            </h3>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Tutup detail proyek"
          >
            Tutup
          </button>
        </div>

        <p className="modal-role">Peran: {project.role}</p>
        <p className="modal-body">{project.details}</p>

        <div className="modal-stack">
          <span className="modal-stack-label">Teknologi:</span>
          <ul className="tag-list">
            {project.stack.map((tech) => (
              <li key={tech} className="tag-item">
                {tech}
              </li>
            ))}
          </ul>
        </div>

        <div className="modal-actions">
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-primary"
          >
            Lihat Repositori GitHub
          </a>
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              Buka Demo Langsung
            </a>
          ) : (
            <span className="status-note">Demo langsung: Segera hadir</span>
          )}
        </div>
      </div>
    </div>
  );
}
