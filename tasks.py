from crewai import Task
from agents import (
    get_market_researcher, get_social_media_manager, 
    get_lead_generation_sdr, get_outreach_specialist
)

def create_research_task(agent):
    return Task(
        description='''Research the current pain points of school principals and curriculum directors 
regarding the need for "adaptive" and "equitable" learning tools. 
Summarize the top 3 trends in EdTech right now.''',
        expected_output="A bulleted summary of 3 key EdTech trends regarding adaptive and equitable learning.",
        agent=agent
    )

def create_social_media_task(agent, context_tasks):
    return Task(
        description='''Using the trends identified by the researcher, write 3 engaging LinkedIn posts 
that subtly introduce 'RealPath Learning' as the solution for personalized learner lessons.''',
        expected_output="3 ready-to-publish LinkedIn posts.",
        agent=agent,
        context=context_tasks
    )

def create_lead_gen_task(agent):
    return Task(
        description='''Define the ideal customer profile (ICP) for RealPath Learning and suggest 
three specific titles of decision-makers we should target in a school district. Provide a mock list of 2 target personas.''',
        expected_output="A description of the ICP and 2 mock target personas with their pain points.",
        agent=agent
    )

def create_outreach_task(agent, context_tasks):
    return Task(
        description='''Based on the target personas identified, write a short, 3-part cold email sequence. 
The emails should mention the ed-tech trends we researched, and offer a demo of 'RealPath Learning'.''',
        expected_output="A 3-part cold email drip campaign text.",
        agent=agent,
        context=context_tasks
    )
