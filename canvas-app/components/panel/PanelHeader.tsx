"use client";

import styles from "@/app/panel/panel.module.css";

export function PanelHeader({ onBack }: { onBack?: () => void }) {
  return (
    <header className={styles.header}>
      <a href="/" className={styles.backLink}>
        &larr; Canvas
      </a>
      <h1 className={styles.title}>Conference Panel</h1>
      <div className={styles.headerSpacer} />
    </header>
  );
}
