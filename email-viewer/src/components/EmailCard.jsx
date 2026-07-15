function formatTimestamp(timestamp) {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return timestamp;
  }

  return date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function EmailCard({ email, onMarkAsRead, onDelete, onCopySubject }) {
  return (
    <article className={`email-card ${email.read ? "is-read" : "is-unread"}`}>
      <div className="email-card-header">
        <div>
          <div className="sender-row">
            <h2>{email.from}</h2>
            {email.important && <span className="badge">Important</span>}
            {!email.read && <span className="unread-dot" aria-label="Unread" />}
          </div>
          <p className="sender-email">{email.email}</p>
        </div>

        <time dateTime={email.timestamp}>{formatTimestamp(email.timestamp)}</time>
      </div>

      <h3>{email.subject}</h3>
      <p className="preview">{email.preview}</p>

      <div className="actions">
        <button type="button" onClick={() => onMarkAsRead(email.id)} disabled={email.read}>
          Mark as Read
        </button>
        <button type="button" onClick={() => onCopySubject(email.subject)}>
          Copy Subject
        </button>
        <button type="button" className="danger" onClick={() => onDelete(email.id)}>
          Delete
        </button>
      </div>
    </article>
  );
}

export default EmailCard;
