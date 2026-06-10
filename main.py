import os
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

# Load environment variables
load_dotenv()

def main():
    print("Welcome to the RealPath Learning Multi-Agent Growth Team!")
    print("Make sure you have set OPENAI_API_KEY in your .env file.")
    print("-" * 50)
    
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
    
    # Assemble the Marketing & Sales Crew
    growth_crew = Crew(
        agents=[researcher, social_manager, lead_gen, outreach],
        tasks=[research_task, social_task, lead_task, outreach_task],
        process=Process.sequential,  # Tasks are executed one after the other
        verbose=True
    )
    
    if not os.environ.get("OPENAI_API_KEY"):
        print("\nERROR: OPENAI_API_KEY is missing!")
        print("Please copy .env.example to .env and add your API keys.")
        return

    # Kickoff the process
    print("\nKicking off the Growth Crew... This may take a few minutes.\n")
    result = growth_crew.kickoff()
    
    print("\n" + "="*50)
    print("CREW EXECUTION COMPLETE! HERE ARE THE RESULTS:")
    print("="*50 + "\n")
    print(result)

if __name__ == "__main__":
    main()
