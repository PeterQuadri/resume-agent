'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { AnalysisResponse } from '@/lib/types';

interface ResultsDisplayProps {
    result: AnalysisResponse;
}

export function ResultsDisplay({ result }: ResultsDisplayProps) {
    const { match_score, reason, learning_plan } = result;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Match Score Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Match Score</CardTitle>
                    <CardDescription>How well your resume matches the job description</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-4xl font-bold">{match_score}%</span>
                        <span className={`text-sm font-medium ${match_score >= 80 ? 'text-green-600' :
                            match_score >= 60 ? 'text-yellow-600' :
                                'text-red-600'
                            }`}>
                            {match_score >= 80 ? 'Excellent Match' :
                                match_score >= 60 ? 'Good Match' :
                                    'Needs Improvement'}
                        </span>
                    </div>
                    <Progress value={match_score} className="h-3" />
                </CardContent>
            </Card>

            {/* Reasoning Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Analysis</CardTitle>
                    <CardDescription>Detailed breakdown of your resume match</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                        <p className="whitespace-pre-wrap text-sm leading-relaxed">{reason}</p>
                    </div>
                </CardContent>
            </Card>

            {/* Learning Plan Section */}
            {learning_plan && learning_plan.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Learning Plan</CardTitle>
                        <CardDescription>
                            Recommended resources to improve your skills
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {learning_plan.map((video, index) => (
                                <a
                                    key={index}
                                    href={video.video}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group block"
                                >
                                    <Card className="overflow-hidden transition-all hover:shadow-lg hover:scale-[1.02]">
                                        {video.thumbnail && (
                                            <div className="aspect-video overflow-hidden bg-muted">
                                                <img
                                                    src={video.thumbnail}
                                                    alt={video.title}
                                                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                                                />
                                            </div>
                                        )}
                                        <CardContent className="p-4">
                                            <h3 className="line-clamp-2 text-sm font-medium leading-tight group-hover:text-primary">
                                                {video.title}
                                            </h3>
                                        </CardContent>
                                    </Card>
                                </a>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
