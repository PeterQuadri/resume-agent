# Career Coach AI (Resume Agent)

An AI-powered resume analysis and career coaching tool. This application compares your resume against a job description, calculates a match score, identifies missing skills, and provides curated YouTube learning resources to bridge the gap.

## Features

- **Resume Analysis:** Upload a PDF resume and paste a job description.
- **AI Matching:** Uses Llama 3 via Groq to analyze the compatibility between your resume and the job.
- **Skill Gap Analysis:** Identifies the top missing skill impeding your success.
- **Curated Learning Resources:** automatically finds and displays relevant YouTube videos to help you learn the missing skill.
- **Interactive UI:** Modern Next.js frontend for a seamless user experience.

## Technology Stack

- **Backend:**
  - [FastAPI](https://fastapi.tiangolo.com/) - High-performance web framework.
  - [LangChain](https://www.langchain.com/) & [LangGraph](https://langchain-ai.github.io/langgraph/) - Framework for building stateful agents.
  - [Groq](https://groq.com/) - High-speed inference for Llama 3 models.
  - [PyPDF2](https://pypi.org/project/PyPDF2/) - PDF text extraction.

- **Frontend:**
  - [Next.js](https://nextjs.org/) (v16) - React framework (App Router).
  - [React](https://react.dev/) (v19) - UI library.
  - [TailwindCSS](https://tailwindcss.com/) (v4) - Utility-first CSS framework.
  - [Shadcn/UI](https://ui.shadcn.com/) - Accessible UI components.

## Prerequisites

- Python 3.8+
- Node.js 18+ (v20 recommended)
- [Groq API Key](https://console.groq.com/)
- [SerpApi Key](https://serpapi.com/) (for video search)

## Installation

### 1. Backend Setup

 Navigate to the project root:
```bash
git clone <repository-url>
cd resume_agent
```

Create and activate a virtual environment:
```bash
# Windows
python -m venv venv
.\venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Set up environment variables:
Create a `.env` file in the root directory and add your API keys:
```env
GROQ_API_KEY=your_groq_api_key_here
SERPAPI_API_KEY=your_serpapi_api_key_here
```

Start the backend server:
```bash
uvicorn api.index:app --reload
```
The API will be available at `http://localhost:8000`.

### 2. Frontend Setup

Open a new terminal and navigate to the `frontend` directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the development server:
```bash
npm run dev
```
The application will be running at `http://localhost:3000`.

## Usage

1. Open your browser and go to `http://localhost:3000`.
2. Paste the **Job Description** into the text area.
3. Upload your **Resume (PDF)**.
4. Click **Analyze**.
5. View your match score, reasoning, and recommended learning videos.

## Project Structure

- `agents/`: Contains the AI agent logic (Career Agent).
- `api/`: FastAPI backend and API endpoints.
- `frontend/`: Next.js frontend application.
- `tools/`: Custom tools for the agent (Job Description comparison, YouTube search).
- `workflows/`: LangGraph definitions.
