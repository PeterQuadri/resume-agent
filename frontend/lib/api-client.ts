import axios from 'axios';
import type { AnalysisResponse } from './types';

const apiClient = axios.create({
    baseURL: '/api',
    timeout: 300000, // 5 minutes
    // ❌ DO NOT set Content-Type here
});

export async function analyzeResume(
    resumeFile: File,
    jobDescription: string
): Promise<AnalysisResponse> {
    const formData = new FormData();
    formData.append('resume', resumeFile);
    formData.append('job_description', jobDescription);

    const response = await apiClient.post<AnalysisResponse>(
        '/analyze',
        formData
    );

    return response.data;
}

export default apiClient;
