export type CategoryType =
  | 'Web Development'
  | 'Frontend Development'
  | 'Backend Development'
  | 'Full Stack Development'
  | 'React Development'
  | 'Node.js Development'
  | 'Flutter Development'
  | 'Android Development'
  | 'AI & Machine Learning'
  | 'Data Science'
  | 'Cyber Security'
  | 'Ethical Hacking'
  | 'Cloud Computing'
  | 'DevOps'
  | 'UI UX Design';

export interface Course {
  id: string;
  title: string;
  description: string;
  category: CategoryType;
  thumbnail: string;
  instructorName: string;
  instructorAvatar?: string;
  instructorExp?: string;
  price: number;
  discountPrice: number;
  rating: number;
  studentCount: number;
  duration: string; // e.g. "42 Hours"
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  bestseller: boolean;
  learningOutcomes: string[];
  requirements: string[];
  curriculum: CurriculumModule[];
}

export interface CurriculumModule {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  videoUrl: string; // Placeholder video or visual mockup
  isPreview: boolean;
}

export interface UserProfile {
  id: string;
  fullname: string;
  username: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'student' | 'admin';
  created_at: string;
  banned?: boolean;
}

export interface Order {
  id: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  price: number;
  paymentMethod: 'JazzCash' | 'EasyPaisa' | 'Stripe' | 'PayPal' | 'Credit Card';
  paymentStatus: 'paid' | 'pending';
  invoiceNumber: string;
  createdAt: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  courseId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface WishlistItem {
  id: string;
  userId: string;
  courseId: string;
}

export interface Progress {
  id: string;
  userId: string;
  courseId: string;
  completedLessons: string[]; // List of lesson IDs completed
  quizScore?: number;
  completedAt?: string;
}

export interface Certificate {
  id: string;
  userId: string;
  userName: string;
  courseId: string;
  courseTitle: string;
  certificateId: string;
  completionDate: string;
  qrCodeValue: string;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  description: string;
}
