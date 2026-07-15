function Header({ unreadCount, totalCount }) {
  return (
    <header className="header">
      <div>
        <p className="eyebrow">Live Email Viewer</p>
        <h1>Inbox</h1>
      </div>

      <div className="header-stats" aria-label="Inbox summary">
        <span>
          <strong>{unreadCount}</strong> unread
        </span>
        <span>{totalCount} total</span>
      </div>
    </header>
  );
}

export default Header;
