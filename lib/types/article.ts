export interface Article {
  id: string;
  title: string;
  content: string;
  excerpt: string | null;
  category: string | null;
  image_url: string | null;
  author_id: string | null;
  author_name: string | null;
  status: 'draft' | 'published';
  is_featured: boolean;
  is_trending: boolean;
  created_at: string;
  updated_at: string;
}

export interface ArticleFormData {
  title: string;
  content: string;
  excerpt?: string;
  category?: string;
  image_url?: string;
  status: 'draft' | 'published';
  is_featured?: boolean;
  is_trending?: boolean;
}
