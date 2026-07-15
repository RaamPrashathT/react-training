import EmailCard from "./EmailCard";

function EmailList({ emails, onMarkAsRead, onDelete, onCopySubject }) {
  if (emails.length === 0) {
    return (
      <section className="empty-state" aria-live="polite">
        <h2>No emails yet</h2>
        <p>New messages from the SSE server will appear here automatically.</p>
      </section>
    );
  }

  return (
    <section className="email-list" aria-label="Email list">
      {emails.map((email) => (
        <EmailCard
          key={email.id}
          email={email}
          onMarkAsRead={onMarkAsRead}
          onDelete={onDelete}
          onCopySubject={onCopySubject}
        />
      ))}
    </section>
  );
}

export default EmailList;
