from langchain_core.tools import tool
import json
from serpapi import GoogleSearch
from config import Config  # <--- IMPORT CONFIG

@tool
def find_youtube_videos_tool(missing_skill: str):
    """
    Searches for YouTube tutorials for a specific missing skill.
    Args:
        missing_skill: The specific technology or skill (e.g., 'SQL for beginners').
    """
    try:
        print(f"[Tool] Searching for videos with query: {missing_skill}")
        params = {
            "engine": "google_videos",
            "q": f"{missing_skill} tutorial",
            "api_key": Config.SERPAPI_API_KEY,
            "num": 3  
        }
        
        search = GoogleSearch(params)
        results = search.get_dict()
        print(f"[Tool] SERPAPI keys: {results.keys()}")
        if "error" in results:
            print(f"[Tool] SERPAPI Error: {results['error']}")
            
        video_results = results.get("video_results", [])
        print(f"[Tool] Found {len(video_results)} videos")
        
        # Clean up the data for the agent
        clean_results = []
        for video in video_results:
            clean_results.append({
                "title": video.get("title"),
                "link": video.get("link"),
                "thumbnail": video.get("thumbnail")
            })
            
        return json.dumps(clean_results)
        
    except Exception as e:
        return f"Error fetching videos: {e}"

