"use client";

import styles from "@/app/panel/panel.module.css";

interface PanelistCardProps {
  name: string;
  role: string;
  color: string;
  text: string;
  status: "pending" | "active" | "complete";
  isSpeaking: boolean;
}

export function PanelistCard({
  name,
  role,
  color,
  text,
  status,
  isSpeaking,
}: PanelistCardProps) {
  const cardClass = [
    styles.card,
    status === "active" ? styles.cardActive : "",
    status === "pending" ? styles.cardPending : "",
    isSpeaking ? styles.cardSpeaking : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cardClass} style={{ borderLeftColor: color }}>
      <div className={styles.cardHeader}>
        <span
          className={`${styles.avatar} ${isSpeaking ? styles.avatarSpeaking : ""}`}
          style={{ backgroundColor: color }}
        >
          {name.charAt(0)}
        </span>
        <div>
          <div className={styles.cardName}>
            {name}
            {isSpeaking && <span className={styles.speakingBadge}>Speaking</span>}
          </div>
          <div className={styles.cardRole}>{role}</div>
        </div>
      </div>
      <div className={styles.cardBody}>
        {status === "pending" && (
          <span className={styles.pendingText}>Waiting to respond...</span>
        )}
        {status === "active" && (
          <>
            {text}
            <span className={styles.typingDots}>
              <span>.</span>
              <span>.</span>
              <span>.</span>
            </span>
          </>
        )}
        {status === "complete" && text}
      </div>
    </div>
  );
}
