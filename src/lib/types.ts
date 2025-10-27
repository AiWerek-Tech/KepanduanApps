

import type { Timestamp } from 'firebase/firestore';

export interface UserProfile {
    id: string; // Document ID
    uid: string;
    email: string;
    displayName?: string;
    photoURL?: string;
    clubId?: string;
    conferenceId?: string;
    appRole: 'Global Admin' | 'Conference Admin' | 'Club Director' | 'Adventurer' | 'Pathfinder' | 'Master Guide' | 'Contributor';
    clubPositions?: string[];
    currentClass?: string;
    createdAt: Timestamp;
}

export interface Conference {
    id: string; // Document ID
    name: string;
    region: string;
    logoUrl?: string;
}

export interface Club {
    id: string; // Document ID
    name: string;
    logoUrl?: string;
    church?: string;
    district?: string;
    conferenceId?: string;
    history?: string;
    description?: string;
    contactInfo?: string;
}

export interface Material {
    id: string; // Document ID
    title: string;
    textContent?: string;
    pdfUrl?: string; // Should be a Google Drive File ID
    audioUrl?: string; // Should be a Google Drive File ID
    youtubeUrl?: string;
    category?: string;
    classLevel?: 'Little Lamb' | 'Early Bird' | 'Busy Bee' | 'Sunbeam' | 'Builder' | 'Helping Hands' | 'Friend' | 'Companion' | 'Explorer' | 'Ranger' | 'Voyager' | 'Guide' | 'Master Guide';
    createdAt?: Timestamp;
    updatedAt?: Timestamp;
}

export interface Honor {
    id: string; // Document ID
    name: string;
    category: 'ADRA' | 'Outdoor Industries' | 'Vocational' | 'Animal Husbandry' | 'Spiritual' | 'Arts & Crafts' | 'Health & Science';
    patchImageUrl?: string;
}

export interface Reflection {
    id: string; // Document ID
    userId: string;
    materialId: string;
    content: string;
    createdAt: Timestamp;
}

export interface Notification {
    id: string; // Document ID
    title: string;
    content: string;
    userId?: string;
    clubId?: string;
    createdAt: Timestamp;
}

export interface UserProgress {
    id: string; // Document ID
    userId: string;
    materialId: string;
    clubYear: string;
    status: 'completed' | 'in_progress' | 'pending_review' | 'needs_revision';
    submissionUrl?: string;
    mentorNotes?: string;
    completedAt?: Timestamp;
    // For querying
    user?: UserProfile;
    material?: Material;
}

export interface Certificate {
    id: string; // Document ID
    userId: string;
    classCompleted: string;
    issueDate: string; // Or Timestamp
    clubDirectorName: string;
    pdfUrl?: string;
}

export interface Activity {
    id: string; // Document ID
    clubId: string;
    title: string;
    description?: string;
    category: 'Pelatihan' | 'Ibadah' | 'Penamatan' | 'Kemah';
    startDate: Timestamp;
    endDate?: Timestamp;
    location?: string;
}
