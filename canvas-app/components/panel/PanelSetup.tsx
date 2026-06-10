"use client";

import { type PanelistConfig } from "@/lib/panel-prompts";
import styles from "@/app/panel/panel.module.css";

const COLORS = ["#7c6af7", "#f76a6a", "#6af7a0", "#f7c06a", "#6ac8f7"];

const PRESETS: Record<string, PanelistConfig[]> = {
  "The Flock": [
    { id: "1", name: "Wren", role: "Strategy Lead", expertise: "routing questions to the right specialist, strategic planning, orchestrating multi-agent workflows. Built on OpenClaw by Shannon Seaver as the brain of the Bird-Brained Briefing system" },
    { id: "2", name: "Osprey", role: "Agent Architect", expertise: "building and designing AI agents, system architecture, choosing the right tools and frameworks. Built on OpenClaw with Supabase backend and ElevenLabs voice" },
    { id: "3", name: "Mockingbird", role: "LinkedIn Drafter", expertise: "writing social media posts in the user's own voice by studying their past writing. Mimics tone, cadence, and style — never sounds generic. Built on Supabase with a voice corpus system, covers LinkedIn, Instagram, and Facebook" },
  ],
  "Full Flock": [
    { id: "1", name: "Wren", role: "Strategy Lead", expertise: "routing and orchestration, strategic planning, deciding which agent handles what. The brain of the operation, built on OpenClaw" },
    { id: "2", name: "SalesHawk", role: "Sales Lead", expertise: "outreach, lead qualification, cold email sequences, CRM workflows. Built on OpenClaw with Supabase for pipeline tracking" },
    { id: "3", name: "Osprey", role: "Agent Architect", expertise: "building AI agents, system design, choosing frameworks. Built on OpenClaw, designs the other birds" },
    { id: "4", name: "Mockingbird", role: "LinkedIn Drafter", expertise: "writing social posts in the user's voice by studying their past writing. Named after the bird that mimics other birds' songs. Built on Supabase with voice corpus upload" },
    { id: "5", name: "Owl", role: "Intelligent Textbook Agent", expertise: "teaching, curriculum design, making AI accessible to non-technical people. Powers Shannon's beginner-friendly AI textbook on OpenClaw" },
  ],
  "Tech Panel": [
    { id: "1", name: "Dr. Maya Chen", role: "AI Research Scientist", expertise: "machine learning, neural networks, responsible AI" },
    { id: "2", name: "James Okafor", role: "Senior Software Architect", expertise: "distributed systems, cloud infrastructure, scalability" },
    { id: "3", name: "Priya Sharma", role: "Product Lead", expertise: "developer experience, API design, product strategy" },
  ],
  "Business Panel": [
    { id: "1", name: "Alex Rivera", role: "Startup CEO", expertise: "go-to-market strategy, fundraising, team building" },
    { id: "2", name: "Sarah Kim", role: "Venture Capitalist", expertise: "investment thesis, market sizing, due diligence" },
    { id: "3", name: "Marcus Williams", role: "Growth Marketing Director", expertise: "demand generation, brand positioning, content strategy" },
  ],
  "Education Panel": [
    { id: "1", name: "Dr. Lisa Thornton", role: "EdTech Researcher", expertise: "adaptive learning, learning analytics, curriculum design" },
    { id: "2", name: "David Park", role: "School Principal", expertise: "K-12 administration, teacher development, equity initiatives" },
    { id: "3", name: "Amara Johnson", role: "Instructional Designer", expertise: "UDL, competency-based learning, educational technology" },
  ],
};

interface PanelSetupProps {
  panelists: PanelistConfig[];
  onChange: (panelists: PanelistConfig[]) => void;
  onStart: () => void;
}

export function PanelSetup({ panelists, onChange, onStart }: PanelSetupProps) {
  function addPanelist() {
    if (panelists.length >= 5) return;
    onChange([
      ...panelists,
      { id: crypto.randomUUID(), name: "", role: "", expertise: "" },
    ]);
  }

  function removePanelist(index: number) {
    onChange(panelists.filter((_, i) => i !== index));
  }

  function updatePanelist(index: number, field: keyof PanelistConfig, value: string) {
    const updated = panelists.map((p, i) =>
      i === index ? { ...p, [field]: value } : p
    );
    onChange(updated);
  }

  function loadPreset(name: string) {
    onChange(
      PRESETS[name].map((p) => ({ ...p, id: crypto.randomUUID() }))
    );
  }

  const canStart =
    panelists.length > 0 &&
    panelists.every((p) => p.name.trim() && p.role.trim());

  return (
    <div className={styles.setup}>
      <h2 className={styles.setupTitle}>Set Up Your Panel</h2>
      <p className={styles.setupSubtitle}>
        Add panelists or load a preset, then start the session.
      </p>

      <div className={styles.presets}>
        {Object.keys(PRESETS).map((name) => (
          <button
            key={name}
            className={styles.presetButton}
            onClick={() => loadPreset(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className={styles.panelistForms}>
        {panelists.map((p, i) => (
          <div
            key={p.id}
            className={styles.panelistForm}
            style={{ borderLeftColor: COLORS[i % COLORS.length] }}
          >
            <div className={styles.formRow}>
              <input
                className={styles.input}
                placeholder="Name"
                value={p.name}
                onChange={(e) => updatePanelist(i, "name", e.target.value)}
              />
              <input
                className={styles.input}
                placeholder="Role (e.g. AI Researcher)"
                value={p.role}
                onChange={(e) => updatePanelist(i, "role", e.target.value)}
              />
              <button
                className={styles.removeButton}
                onClick={() => removePanelist(i)}
                title="Remove panelist"
              >
                x
              </button>
            </div>
            <input
              className={styles.input}
              placeholder="Expertise (e.g. machine learning, ethics, policy)"
              value={p.expertise}
              onChange={(e) => updatePanelist(i, "expertise", e.target.value)}
            />
          </div>
        ))}
      </div>

      <div className={styles.setupActions}>
        {panelists.length < 5 && (
          <button className={styles.addButton} onClick={addPanelist}>
            + Add Panelist
          </button>
        )}
        <button
          className={styles.startButton}
          onClick={onStart}
          disabled={!canStart}
        >
          Start Panel
        </button>
      </div>
    </div>
  );
}
