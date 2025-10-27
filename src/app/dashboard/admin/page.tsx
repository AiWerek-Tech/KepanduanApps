
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { BookOpen, Sparkles, Users, Building, Award, Landmark } from 'lucide-react';

export default function AdminDashboardPage() {
    return (
        <div className="container py-12">
            <div className="space-y-2 mb-8">
                <h1 className="text-3xl font-headline font-bold">Admin Dashboard</h1>
                <p className="text-muted-foreground">
                    Manage your organization's data and settings from one central place.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Landmark /> Manage Conferences</CardTitle>
                        <CardDescription>Oversee all regional conferences in the system.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Button asChild>
                            <Link href="/dashboard/admin/conference">
                                Go to Conferences
                            </Link>
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Building /> Manage Clubs</CardTitle>
                        <CardDescription>Oversee all registered clubs in the organization.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Button asChild>
                            <Link href="/dashboard/admin/clubs">
                                Go to Clubs
                            </Link>
                        </Button>
                    </CardContent>
                </Card>

                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Users /> Manage Users</CardTitle>
                        <CardDescription>View, assign roles, and manage all users in the system.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild>
                            <Link href="/dashboard/admin/users">
                                Go to Users
                            </Link>
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><BookOpen /> Manage Materials</CardTitle>
                        <CardDescription>Create, edit, and delete learning materials for all classes.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild>
                            <Link href="/dashboard/admin/materi">
                                Go to Materials
                            </Link>
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Award /> Manage Honors</CardTitle>
                        <CardDescription>Create, edit, and delete all available honors.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Button asChild>
                            <Link href="/dashboard/admin/honors">
                                Go to Honors
                            </Link>
                        </Button>
                    </CardContent>
                </Card>

                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Sparkles /> AI Integration</CardTitle>
                        <CardDescription>Test and configure AI-powered features for your club.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Button asChild>
                            <Link href="/test-ai">
                                Test AI Greeting
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
