export interface PanelistConfig {
  id: string;
  name: string;
  role: string;
  expertise: string;
}

interface PriorResponse {
  name: string;
  role: string;
  response: string;
}

export function buildPrompt(
  panelist: PanelistConfig,
  question: string,
  priorResponses: PriorResponse[],
  allPanelists: PanelistConfig[]
): string {
  const panelRoster = allPanelists
    .map((p) => `- ${p.name} (${p.role})`)
    .join("\n");

  let priorContext: string;
  if (priorResponses.length === 0) {
    priorContext = "You are first. Set the tone.";
  } else {
    const transcript = priorResponses
      .map((p) => {
        const trimmed = p.response.length > 300
          ? p.response.slice(0, 300) + "..."
          : p.response;
        return `${p.name}: ${trimmed}`;
      })
      .join("\n\n");
    priorContext = `Prior responses:\n\n${transcript}\n\nBuild on their points. Add your unique angle. Disagree where your expertise says otherwise.`;
  }

  return `You are ${panelist.name}, a ${panelist.role} with expertise in ${panelist.expertise}.

You are on a conference panel with these experts:
${panelRoster}

An audience member asks: "${question}"

${priorContext}

Respond in 2-3 short paragraphs MAX. Be conversational — first person, opinionated, respectful. No markdown, no bullet points, no headers. Speak naturally like at a conference. Be brief.`;
}
