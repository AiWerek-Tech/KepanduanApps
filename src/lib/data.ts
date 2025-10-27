import {
  Shield,
  Compass,
  BookUser,
  UserCheck,
  BarChart3,
  WifiOff,
  Sparkles,
  Home,
  BookOpen,
  Milestone,
  Music,
  BookCopy,
  Shirt,
  Award,
  BookMarked,
  Bell,
  MessageSquare,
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
    icon: UserCheck,
    title: 'Konten Berbasis Peran',
    description: 'Materi yang disesuaikan untuk Adventurer, Pathfinder, dan Master Guide.',
  },
  {
    icon: BarChart3,
    title: 'Pelacakan Kemajuan',
    description: 'Pantau kemajuan Anda melalui modul dan persyaratan.',
  },
  {
    icon: WifiOff,
    title: 'Mode Offline',
    description: 'Akses materi yang telah diunduh bahkan tanpa koneksi internet.',
  },
  {
    icon: Sparkles,
    title: 'Rekomendasi AI',
    description: 'Dapatkan saran pembelajaran yang dipersonalisasi berdasarkan minat Anda.',
  },
];

export const dashboardNavItems = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: Home,
  },
  {
    href: '/materi',
    label: 'Materi',
    icon: BookOpen,
  },
  {
    href: '/refleksi',
    label: 'Refleksi',
    icon: MessageSquare,
  },
  {
    href: '/notifikasi',
    label: 'Notifikasi',
    icon: Bell,
  },
  {
    href: '/perjanjian',
    label: 'Perjanjian & Peraturan',
    icon: Milestone,
  },
  {
    href: '/mars',
    label: 'Mars',
    icon: Music,
  },
  {
    href: '/buku-panduan',
    label: 'Buku Panduan',
    icon: BookCopy,
  },
  {
    href: '/seragam',
    label: 'Seragam',
    icon: Shirt,
  },
  {
    href: '/honors',
    label: 'Kepahaman (Honors)',
    icon: Award,
  },
];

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
