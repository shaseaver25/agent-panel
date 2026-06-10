from crewai import Agent

def get_market_researcher():
    return Agent(
        role='EdTech Market Researcher',
        goal='Identify current trends and pain points for teachers and school administrators to help sell RealPath Learning.',
        backstory='You are a seasoned market researcher specializing in K-12 and higher education technology. You understand what drives educators to adopt new tools.',
        verbose=True,
        allow_delegation=False
    )

def get_social_media_manager():
    return Agent(
        role='Social Media Manager',
        goal='Draft engaging LinkedIn and Twitter content that promotes RealPath Learning as an equitable and adaptive ed-tech solution.',
        backstory='You are a creative social media expert who knows how to make content go viral in teacher communities online.',
        verbose=True,
        allow_delegation=False
    )

def get_lead_generation_sdr():
    return Agent(
        role='Lead Generation Specialist',
        goal='Identify potential buyer personas (e.g., Principals, Tech Directors, Curriculum Coordinators) who would benefit from RealPath Learning.',
        backstory='You are a relentless sales development rep (SDR) with a knack for finding the right contact details for high-level decision makers in schools.',
        verbose=True,
        allow_delegation=False
    )

def get_outreach_specialist():
    return Agent(
        role='Email Outreach Specialist',
        goal='Craft personalized, high-converting cold email templates targeting the leads identified.',
        backstory='You are a master copywriter whose cold emails never sound "salesy" but always strike a chord with the reader by addressing their exact problems.',
        verbose=True,
        allow_delegation=False
    )
