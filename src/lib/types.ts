export interface Material {
    id: string;
    title: string;
    textContent?: string;
    pdfUrl?: string;
    audioUrl?: string;
    youtubeUrl?: string;
    category?: string;
    classType?: 'Adventurer' | 'Pathfinder' | 'Master Guide';
}

export interface Reflection {
    id: string;
    userId: string;
    materialId: string;
    content: string;
    createdAt: firebase.firestore.Timestamp | Date;
}

export interface Notification {
    id: string;
    title: string;
    content: string;
    userId?: string;
    createdAt: firebase.firestore.Timestamp | Date;
}

export interface UserProfile {
    uid: string;
    email: string;
    displayName: string;
    photoURL?: string;
    role: 'Adventurer' | 'Pathfinder' | 'CMG' | 'Master Guide' | 'Contributor' | 'Admin';
    createdAt: firebase.firestore.Timestamp | Date;
}
