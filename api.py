import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from crewai import Crew, Process

from agents import (
    get_market_researcher, get_social_media_manager, 
    get_lead_generation_sdr, get_outreach_specialist
)
from tasks import (
    create_research_task, create_social_media_task, 
    create_lead_gen_task, create_outreach_task
)

load_dotenv()

app = FastAPI(title="RealPath Learning Agents API", description="API to run Marketing and Sales agents.")

# Allow CORS for Lovable frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this in production
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CampaignRequest(BaseModel):
    theme: str = "Adaptive and equitable learning tools in EdTech"

@app.get("/health")
async def health_check():
    return {"status": "ok", "message": "RealPath Learning API is running!"}

@app.post("/run-agents")
async def run_agents(request: CampaignRequest):
    if not os.environ.get("OPENAI_API_KEY"):
        return {"error": "OPENAI_API_KEY is not set."}

    # Initialize Agents
    researcher = get_market_researcher()
    social_manager = get_social_media_manager()
    lead_gen = get_lead_generation_sdr()
    outreach = get_outreach_specialist()
    
    # Initialize Tasks
    research_task = create_research_task(researcher)
    social_task = create_social_media_task(social_manager, [research_task])
    lead_task = create_lead_gen_task(lead_gen)
    outreach_task = create_outreach_task(outreach, [lead_task, research_task])
    
    growth_crew = Crew(
        agents=[researcher, social_manager, lead_gen, outreach],
        tasks=[research_task, social_task, lead_task, outreach_task],
        process=Process.sequential,
        verbose=True
    )
    
    # Execute the crew
    growth_crew.kickoff()
    
    # Collect ALL task outputs
    return {
        "status": "success",
        "message": "Agents finished executing.",
        "research": str(research_task.output),
        "social_posts": str(social_task.output),
        "lead_personas": str(lead_task.output),
        "outreach_emails": str(outreach_task.output),
        "output": (
            "## 📊 EdTech Market Research\n\n" + str(research_task.output) +
            "\n\n---\n\n## 📱 LinkedIn Posts\n\n" + str(social_task.output) +
            "\n\n---\n\n## 🎯 Target Personas\n\n" + str(lead_task.output) +
            "\n\n---\n\n## ✉️ Cold Email Sequence\n\n" + str(outreach_task.output)
        )
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
