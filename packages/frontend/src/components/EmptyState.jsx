import { PlusOutlined } from '@ant-design/icons';

function EmptyState({ icon, title, description, onAction, actionLabel, actionText }) {
  const ctaLabel = actionLabel || actionText;

  return (
    <div className="empty-state-rich">
      {icon && <div className="empty-icon">{icon}</div>}
      <h3 className="empty-title">{title}</h3>
      {description && <p className="empty-desc">{description}</p>}
      {onAction && ctaLabel && (
        <button type="button" className="btn-primary" onClick={onAction} style={{ marginTop: 6 }}>
          <PlusOutlined /> {ctaLabel}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
