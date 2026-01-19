export interface Course {
  id: string;
  title: string;
  description: string;
  duration: string | null;
  instructor: string;
  instructor_bio: string | null;
  instructor_image: string | null;
  category: string;
  thumbnail_url: string | null;
  thumbnail_path: string | null;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  views: number;
  rating: number | null;
  content: string | null;
  video_url: string | null;
  video_path: string | null;
  tags: string[];
  author_id: string | null;
  author_name: string | null;
  status: 'draft' | 'published';
  created_at: string;
  updated_at: string;
}

export interface CourseFormData {
  title: string;
  description: string;
  duration?: string;
  instructor: string;
  instructor_bio?: string;
  instructor_image?: string;
  category: string;
  thumbnail_url?: string;
  thumbnail_path?: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  content?: string;
  video_url?: string;
  video_path?: string;
  tags?: string[];
  status: 'draft' | 'published';
}

export const COURSE_CATEGORIES = [
  'Blockchain Basics',
  'DeFi',
  'NFTs',
  'Trading',
  'Web3 Development',
  'Security',
  'Programming',
  'Smart Contracts',
  'Blockchain Technology',
  'Tokenomics',
  'Finance',
] as const;

export const COURSE_LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;
