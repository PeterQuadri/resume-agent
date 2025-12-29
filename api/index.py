from fastapi import FastAPI, HTTPException, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from workflows.matching_workflow import app as graph_app
from langchain_core.messages import HumanMessage, ToolMessage
import re
import json
import ast
import PyPDF2
import io

# Initialize FastAPI
app = FastAPI()

# Add CORS middleware to allow frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Career Coach AI is running!"}

def parse_response(final_response: str, messages: list) -> dict:
    """Parse the agent response into structured JSON"""
    # Extract score (e.g., "60%", "85%")
    score_match = re.search(r'(\d+)%', final_response)
    score = int(score_match.group(1)) if score_match else 0
    
    # Extract reason - the full explanation text
    reason = final_response.strip()
    
    # Extract videos from tool results in message history
    videos = []
    for msg in messages:
        if isinstance(msg, ToolMessage):
            try:
                # Try parsing as JSON first (new format)
                print(f"[Backend] Parsing tool output: {msg.content[:100]}...")
                video_data = json.loads(msg.content)
            except json.JSONDecodeError:
                try:
                    # Fallback to literal_eval (old format)
                    video_data = ast.literal_eval(msg.content)
                except (ValueError, SyntaxError):
                    print(f"[Backend] Failed to parse tool output")
                    continue
            
            if isinstance(video_data, list):
                print(f"[Backend] Found {len(video_data)} videos in tool output")
                videos = [
                    {
                        "title": v.get("title", ""),
                        "video": v.get("link", ""),
                        "thumbnail": v.get("thumbnail", "")
                    }
                    for v in video_data if isinstance(v, dict) and v.get("link")
                ]
                if videos:
                    break
    
    # If no videos from tool results, try parsing from text response
    if not videos:
        print("[Backend] No videos from tool, trying fallback regex parsing...")
        # Regex to capture:
        # 1. Markdown: [Title](url)
        # 2. Plain: Title: url
        # 3. Plain: 1. url
        video_pattern = r'(?:\[([^\]]+)\]\((https?://(?:www\.)?youtube\.com/watch\?v=[^\)]+)\)|(?:^|\n)\s*\d+\.\s*(?:["\']?([^"\']+)["\']?)?[-:]?\s*(https?://(?:www\.)?youtube\.com/watch\?v=\S+))'
        matches = re.findall(video_pattern, final_response)
        print(f"[Backend] Fallback matches found: {len(matches)}")
        
        for md_title, md_link, plain_title, plain_link in matches:
            title = md_title if md_title else plain_title
            link = md_link if md_link else plain_link
            
            # If title is empty/missing, use a generic one
            if not title or title.strip() == "":
                title = "Recommended Video"
                
            videos.append({
                "title": title.strip(),
                "video": link,
                "thumbnail": ""  # Thumbnail not available from text parsing
            })
    
    return {
        "match_score": score,
        "reason": reason,
        "learning_plan": videos
    }


def extract_text_from_pdf(pdf_file: bytes) -> str:
    """Extract text from PDF file bytes"""
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(pdf_file))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        return text.strip()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to extract text from PDF: {str(e)}")

@app.post("/analyze")
async def analyze_career(
    resume: UploadFile = File(...),
    job_description: str = Form(...)
):
    """
    Endpoint that triggers the Agent Workflow.
    Accepts a PDF resume file and job description text.
    """
    try:
        # Validate file type
        if not resume.filename.endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are supported")
        
        # Read and extract text from PDF
        pdf_content = await resume.read()
        resume_text = extract_text_from_pdf(pdf_content)
        
        if not resume_text:
            raise HTTPException(status_code=400, detail="Could not extract text from PDF")
        
        print(f"[Backend] Extracted {len(resume_text)} characters from PDF")
        print(f"[Backend] Job description: {len(job_description)} characters")
        
        # Create the initial prompt for the agent
        initial_prompt = (
            f"Here is a Job Description: {job_description} \n\n"
            f"Here is a Resume: {resume_text} \n\n"
            "Step 1: Compare them and calculate a percentage match score. "
            "Step 2: If the score is under 100%, identify the TOP missing skill. "
            "Step 3: YOU MUST USE the 'find_youtube_videos_tool' to find 3 real YouTube videos for that missing skill. "
            "DO NOT HALLUCINATE LINKS. "
            "Step 4: Final output should be the Score and the Reasoning. "
            "DO NOT list the video links in your text response; they will be shown automatically."
        )
        
        inputs = {"messages": [HumanMessage(content=initial_prompt)]}
        
        # Run the graph (invoke waits for the whole chain to finish)
        print("[Backend] Running AI agent...")
        result = graph_app.invoke(inputs)
        
        print("[Backend] Agent execution finished. Message history:")
        for i, msg in enumerate(result["messages"]):
            print(f"  [{i}] {type(msg).__name__}: {msg.content[:100]}... (Tool Calls: {len(msg.tool_calls) if hasattr(msg, 'tool_calls') else 0})")
        
        # Extract the final message content
        final_response = result["messages"][-1].content
        
        # Parse and structure the response
        structured_response = parse_response(final_response, result["messages"])
        
        print(f"[Backend] Analysis complete. Match score: {structured_response['match_score']}%")
        print(f"[Backend] Extracted {len(structured_response['learning_plan'])} videos.")
        
        return structured_response

    except HTTPException:
        raise
    except Exception as e:
        print(f"[Backend] Error: {str(e)}")
        # Print stack trace
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
