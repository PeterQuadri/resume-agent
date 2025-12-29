export interface VideoResource {
  title: string;
  video: string;
  thumbnail: string;
}

export interface AnalysisResponse {
  match_score: number;
  reason: string;
  learning_plan: VideoResource[];
}

export interface AnalysisRequest {
  resume: File;
  job_description: string;
}
