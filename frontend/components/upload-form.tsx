'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { analyzeResume } from '@/lib/api-client';
import type { AnalysisResponse } from '@/lib/types';

interface UploadFormProps {
    onAnalysisComplete: (result: AnalysisResponse) => void;
}

export function UploadForm({ onAnalysisComplete }: UploadFormProps) {
    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [jobDescription, setJobDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file type
            if (file.type !== 'application/pdf') {
                setError('Please upload a PDF file');
                setResumeFile(null);
                return;
            }
            // Validate file size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                setError('File size must be less than 10MB');
                setResumeFile(null);
                return;
            }
            setResumeFile(file);
            setError(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!resumeFile || !jobDescription.trim()) {
            setError('Please provide both a resume and job description');
            return;
        }

        setIsLoading(true);

        try {
            console.log('Submitting analysis request...');
            const result = await analyzeResume(resumeFile, jobDescription);
            console.log('Analysis complete:', result);
            onAnalysisComplete(result);
        } catch (err) {
            console.error('Analysis error:', err);
            setError(
                err instanceof Error
                    ? err.message
                    : 'Failed to analyze resume. Please try again.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="resume">Resume (PDF)</Label>
                <Input
                    id="resume"
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    disabled={isLoading}
                    className="cursor-pointer"
                />
                {resumeFile && (
                    <p className="text-sm text-muted-foreground">
                        Selected: {resumeFile.name} ({(resumeFile.size / 1024).toFixed(1)} KB)
                    </p>
                )}
            </div>

            <div className="space-y-2">
                <Label htmlFor="job-description">Job Description</Label>
                <Textarea
                    id="job-description"
                    placeholder="Paste the job description here..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    disabled={isLoading}
                    rows={10}
                    className="resize-none"
                />
                <p className="text-sm text-muted-foreground">
                    {jobDescription.length} characters
                </p>
            </div>

            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <Button
                type="submit"
                disabled={isLoading || !resumeFile || !jobDescription.trim()}
                className="w-full"
                size="lg"
            >
                {isLoading ? 'Analyzing...' : 'Analyze Resume'}
            </Button>
        </form>
    );
}
