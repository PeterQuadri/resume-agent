import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:8000';

export async function POST(request: NextRequest) {
    try {
        console.log('[API Route] Received analyze request');

        // Get the form data from the request
        const formData = await request.formData();
        const resume = formData.get('resume') as File;
        const jobDescription = formData.get('job_description') as string;

        if (!resume || !jobDescription) {
            console.error('[API Route] Missing required fields');
            return NextResponse.json(
                { error: 'Resume file and job description are required' },
                { status: 400 }
            );
        }

        console.log('[API Route] Resume file:', resume.name, 'Size:', resume.size);
        console.log('[API Route] Job description length:', jobDescription.length);

        // Create a new FormData to send to the backend
        const backendFormData = new FormData();
        backendFormData.append('resume', resume);
        backendFormData.append('job_description', jobDescription);

        console.log('[API Route] Forwarding request to backend:', `${BACKEND_URL}/analyze`);

        // Forward the request to the FastAPI backend
        const response = await axios.post(
            `${BACKEND_URL}/analyze`,
            backendFormData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                timeout: 120000, // 2 minutes timeout for AI processing
            }
        );

        console.log('[API Route] Backend response status:', response.status);
        console.log('[API Route] Backend response data:', response.data);

        return NextResponse.json(response.data);
    } catch (error) {
        console.error('[API Route] Error:', error);

        if (axios.isAxiosError(error)) {
            const status = error.response?.status || 500;
            const message = error.response?.data?.detail || error.message;

            console.error('[API Route] Axios error:', {
                status,
                message,
                data: error.response?.data,
            });

            return NextResponse.json(
                { error: message },
                { status }
            );
        }

        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
