
import {
  Home,
  BookOpen,
  Music,
  BookCopy,
  Shirt,
  Award,
  Bell,
  MessageSquare,
  Sparkles,
  Shield,
  Compass,
  UserCheck,
  BarChart3,
  WifiOff,
  TrendingUp,
} from 'lucide-react';
import type { RecommendContentInput } from '@/ai/flows/content-recommendation';

export const classes = [
  {
    id: 'adventurer',
    name: 'Adventurer',
    description: 'Untuk anak-anak usia 4-9 tahun, berfokus pada pertumbuhan melalui empat area fundamental: My God, My Self, My Family, dan My World.',
    imageId: 'adventurer-class',
  },
  {
    id: 'pathfinder',
    name: 'Pathfinder',
    description: 'Untuk remaja usia 10-15 tahun, dengan kurikulum 7 jalur pembelajaran yang mencakup pertumbuhan pribadi, spiritual, dan keterampilan praktis.',
    imageId: 'pathfinder-class',
  },
  {
    id: 'master-guide',
    name: 'Master Guide',
    description: 'Program pelatihan kepemimpinan tingkat lanjut untuk pembina dan mereka yang berusia 16+, berfokus pada mentorship dan pengembangan komunitas.',
    imageId: 'master-guide-class',
  },
];

export const features = [
  {
    icon: Shield,
    title: 'Manajemen Klub',
    description: 'Kelola anggota, kelas, dan tahun pelayanan di satu tempat.',
  },
  {
    icon: BookOpen,
    title: 'Kurikulum Digital',
    description: 'Akses materi Adventurer, Pathfinder, dan Master Guide secara online.',
  },
  {
    icon: Award,
    title: 'Pelacakan Kemajuan',
    description: 'Pantau kemajuan kelas dan lihat riwayat pencapaian anggota.',
  },
  {
    icon: Sparkles,
    title: 'Rekomendasi AI',
    description: 'Dapatkan saran pembelajaran yang dipersonalisasi dari AI.',
  },
];

export const dashboardNavItems = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: Home,
  },
  {
    href: '/dashboard/materi',
    label: 'Materi',
    icon: BookOpen,
  },
  {
    href: '/dashboard/progress',
    label: 'Progres Saya',
    icon: TrendingUp,
  },
  {
    href: '/dashboard/refleksi',
    label: 'Refleksi',
    icon: MessageSquare,
  },
  {
    href: '/dashboard/notifikasi',
    label: 'Notifikasi',
    icon: Bell,
  },
  {
    href: '/dashboard/mars',
    label: 'Mars',
    icon: Music,
  },
  {
    href: '/dashboard/buku-panduan',
    label: 'Buku Panduan',
    icon: BookCopy,
  },
  {
    href: '/dashboard/seragam',
    label: 'Seragam',
    icon: Shirt,
  },
  {
    href: '/dashboard/honors',
    label: 'Kepahaman (Honors)',
    icon: Award,
  },
];

// This mock data is now primarily a fallback or for testing purposes, 
// as the live component will fetch real data.
export const mockUserAndContent: RecommendContentInput = {
  userProfile: {
    userId: 'user-pathfinder-123',
    interests: ['Nature Study', 'Spiritual Discovery', 'Outdoor Living'],
    progress: {
      'path-friend-01': 100,
      'path-friend-02': 100,
      'path-friend-03': 75,
    },
    role: 'Pathfinder',
  },
  availableContent: [
    // Adventurer
    { moduleId: 'adv-lamb-01', title: 'Little Lamb: My God', description: 'Learning about God\'s love.', category: 'My God', classType: 'Adventurer' },
    { moduleId: 'adv-bee-01', title: 'Busy Bee: My Family', description: 'Helping at home.', category: 'My Family', classType: 'Adventurer' },
    
    // Pathfinder - Friend (Mostly completed)
    { moduleId: 'path-friend-01', title: 'Friend: Personal Growth', description: 'Developing personal habits.', category: 'Personal Growth', classType: 'Pathfinder' },
    { moduleId: 'path-friend-02', title: 'Friend: Spiritual Discovery', description: 'Learning Bible stories.', category: 'Spiritual Discovery', classType: 'Pathfinder' },
    { moduleId: 'path-friend-03', title: 'Friend: Nature Study', description: 'Identifying local birds.', category: 'Nature Study', classType: 'Pathfinder' },

    // Pathfinder - Companion (Next logical step)
    { moduleId: 'path-comp-01', title: 'Companion: Health & Fitness', description: 'First aid basics.', category: 'Health & Fitness', classType: 'Pathfinder' },
    { moduleId: 'path-comp-02', title: 'Companion: Outdoor Living', description: 'Basic knot tying.', category: 'Outdoor Living', classType: 'Pathfinder' },
    { moduleId: 'path-comp-03', title: 'Companion: Spiritual Discovery', description: 'The life of Jesus.', category: 'Spiritual Discovery', classType: 'Pathfinder' },

    // Pathfinder - Explorer (Advanced)
    { moduleId: 'path-exp-01', title: 'Explorer: Serving Others', description: 'Community service project.', category: 'Serving Others', classType: 'Pathfinder' },

    // Master Guide
    { moduleId: 'mg-lead-01', title: 'Master Guide: Leadership Identity', description: 'Understanding leadership styles.', category: 'Leadership Identity & Growth', classType: 'Master Guide' },
  ],
  numberOfRecommendations: 3,
};
