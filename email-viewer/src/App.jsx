import { useCallback, useEffect, useMemo, useState } from "react";
import Header from "./components/Header";
import EmailList from "./components/EmailList";
import useSSE from "./hooks/useSSE";
import "./App.css";

const STORAGE_KEY = "live-email-viewer-emails";

function loadStoredEmails() {
  try {
    const savedEmails = localStorage.getItem(STORAGE_KEY);
    return savedEmails ? JSON.parse(savedEmails) : [];
  } catch (error) {
    console.error("Could not load emails from localStorage:", error);
    return [];
  }
}

function showEmailNotification(email) {
  if (!("Notification" in window)) {
    return;
  }

  if (Notification.permission === "granted" && document.hidden === true) {
    new Notification(email.subject, {
      body: `${email.from}\n${email.preview}`,
    });
  }
}

function App() {
  const [emails, setEmails] = useState(loadStoredEmails);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(emails));
    } catch (error) {
      console.error("Could not save emails to localStorage:", error);
    }
  }, [emails]);

  const handleEmail = useCallback((email) => {
    const incomingEmail = {
      ...email,
      read: false,
    };

    showEmailNotification(incomingEmail);
    setEmails((prevEmails) => [incomingEmail, ...prevEmails]);
  }, []);

  useSSE(handleEmail);

  const unreadCount = useMemo(
    () => emails.filter((email) => !email.read).length,
    [emails]
  );

  const markAsRead = useCallback((id) => {
    setEmails((prevEmails) =>
      prevEmails.map((email) =>
        email.id === id ? { ...email, read: true } : email
      )
    );
  }, []);

  const deleteEmail = useCallback((id) => {
    setEmails((prevEmails) => prevEmails.filter((email) => email.id !== id));
  }, []);

  const copySubject = useCallback(async (subject) => {
    try {
      await navigator.clipboard.writeText(subject);
      console.log("Copied subject:", subject);
    } catch (error) {
      console.error("Could not copy subject:", error);
    }
  }, []);

  return (
    <main className="app-shell">
      <Header unreadCount={unreadCount} totalCount={emails.length} />
      <EmailList
        emails={emails}
        onMarkAsRead={markAsRead}
        onDelete={deleteEmail}
        onCopySubject={copySubject}
      />
    </main>
  );
}

export default App;
