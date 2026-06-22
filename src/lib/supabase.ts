import { createClient } from '@supabase/supabase-js';
import { Course, UserProfile, Order, Review, WishlistItem, Progress, Certificate, Coupon } from '../types';
import { INITIAL_COURSES } from '../data/courses';

const supabaseUrl = 'https://eeketswyvfwyrjfmqgfy.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVla2V0c3d5dmZ3eXJqZm1xZ2Z5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE0OTc1NDQsImV4cCI6MjA5NzA3MzU0NH0.GUMBj6uoUBa4pUXVez28-Q-cYeVMj0ZnUlroKeJK8ZE';

// Safely initialize the client
export const supabase = createClient(supabaseUrl, supabaseKey);

// Status indicator
let supabaseOperational = true;

// Preload localStorage with default courses if empty
const getLocalCourses = (): Course[] => {
  const local = localStorage.getItem('academy_courses');
  if (local) {
    try {
      return JSON.parse(local);
    } catch (e) {
      // Ignored
    }
  }
  localStorage.setItem('academy_courses', JSON.stringify(INITIAL_COURSES));
  return INITIAL_COURSES;
};

const saveLocalCourses = (courses: Course[]) => {
  localStorage.setItem('academy_courses', JSON.stringify(courses));
};

const getLocalProfiles = (): UserProfile[] => {
  const local = localStorage.getItem('academy_profiles');
  if (local) {
    try {
      return JSON.parse(local);
    } catch (e) {}
  }
  // Base Admin pre-seeding
  const baseAdmin: UserProfile[] = [
    {
      id: 'admin-user-id',
      fullname: 'Chief Academic Admin',
      username: 'admin',
      email: 'admin@codestudio.pro',
      phone: '+923001234567',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150',
      role: 'admin',
      created_at: new Date().toISOString()
    }
  ];
  localStorage.setItem('academy_profiles', JSON.stringify(baseAdmin));
  return baseAdmin;
};

// Main Db Manager
export const db = {
  isSupabaseConnected: () => supabaseOperational,

  setSupabaseOperationalState: (val: boolean) => {
    supabaseOperational = val;
  },

  // ---------------- COURSES SERVICES ----------------
  async getCourses(): Promise<Course[]> {
    try {
      const { data, error } = await supabase.from('courses').select('*');
      if (error || !data || data.length === 0) {
        // Fallback
        return getLocalCourses();
      }
      // Map to ts model
      return data.map((d: any) => ({
        id: d.id,
        title: d.title,
        description: d.description,
        category: d.category,
        thumbnail: d.thumbnail,
        instructorName: d.instructor || d.instructor_name || 'Senior Instructor',
        price: d.price,
        discountPrice: d.discount_price || d.price,
        rating: d.rating || 4.8,
        studentCount: d.student_count || 120,
        duration: d.duration || '20 Hours',
        level: d.level || 'All Levels',
        bestseller: d.bestseller || false,
        learningOutcomes: d.learning_outcomes || ['Learn foundational engineering', 'Build real portfolios'],
        requirements: d.requirements || ['Laptop & Internet interface'],
        curriculum: d.curriculum || []
      }));
    } catch {
      return getLocalCourses();
    }
  },

  async addCourse(course: Course): Promise<Course> {
    const local = getLocalCourses();
    local.unshift(course);
    saveLocalCourses(local);

    try {
      const { error } = await supabase.from('courses').insert({
        id: course.id,
        title: course.title,
        description: course.description,
        category: course.category,
        thumbnail: course.thumbnail,
        instructor: course.instructorName,
        price: course.price,
        discount_price: course.discountPrice,
        duration: course.duration,
        level: course.level,
        bestseller: course.bestseller,
        learning_outcomes: course.learningOutcomes,
        requirements: course.requirements,
        curriculum: course.curriculum
      });
      if (error) console.log('Remote insert failed, saved locally:', error.message);
    } catch (e) {
      console.log('Firebase or Supabase network skip, buffered locally.');
    }
    return course;
  },

  async updateCourse(updated: Course): Promise<Course> {
    const local = getLocalCourses();
    const idx = local.findIndex(c => c.id === updated.id);
    if (idx !== -1) {
      local[idx] = updated;
      saveLocalCourses(local);
    }
    try {
      await supabase.from('courses').update({
        title: updated.title,
        description: updated.description,
        category: updated.category,
        thumbnail: updated.thumbnail,
        price: updated.price,
        discount_price: updated.discountPrice,
        duration: updated.duration,
        level: updated.level,
        bestseller: updated.bestseller,
        learning_outcomes: updated.learningOutcomes,
        requirements: updated.requirements,
        curriculum: updated.curriculum
      }).eq('id', updated.id);
    } catch {}
    return updated;
  },

  async deleteCourse(id: string): Promise<boolean> {
    const local = getLocalCourses();
    const filtered = local.filter(c => c.id !== id);
    saveLocalCourses(filtered);
    try {
      await supabase.from('courses').delete().eq('id', id);
    } catch {}
    return true;
  },

  // ---------------- AUTHENTICATION & PROFILES ----------------
  async getProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
      if (!error && data) {
        return {
          id: data.id,
          fullname: data.fullname || data.full_name,
          username: data.username,
          email: data.email,
          phone: data.phone,
          avatar: data.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150',
          role: data.role || 'student',
          created_at: data.created_at,
          banned: data.banned || false
        };
      }
    } catch {}

    const localProfs = getLocalProfiles();
    return localProfs.find(p => p.id === userId) || null;
  },

  async saveProfile(profile: UserProfile): Promise<UserProfile> {
    const localProfs = getLocalProfiles();
    const filtered = localProfs.filter(p => p.id !== profile.id);
    filtered.push(profile);
    localStorage.setItem('academy_profiles', JSON.stringify(filtered));

    try {
      await supabase.from('profiles').upsert({
        id: profile.id,
        fullname: profile.fullname,
        username: profile.username,
        email: profile.email,
        phone: profile.phone,
        avatar: profile.avatar,
        role: profile.role,
        banned: profile.banned || false,
        created_at: profile.created_at
      });
    } catch {}
    return profile;
  },

  // ---------------- ORDERS ----------------
  async getOrders(userId?: string): Promise<Order[]> {
    const getLocalOrders = (): Order[] => {
      const o = localStorage.getItem('academy_orders');
      return o ? JSON.parse(o) : [];
    };

    try {
      let query = supabase.from('orders').select('*');
      if (userId) query = query.eq('user_id', userId);
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map((d: any) => ({
          id: d.id,
          userId: d.user_id,
          courseId: d.course_id,
          courseTitle: d.course_title || 'Enrolled Course',
          price: d.price || 0,
          paymentMethod: d.payment_method || 'Credit Card',
          paymentStatus: d.payment_status || 'paid',
          invoiceNumber: d.invoice_number || `INV-${Date.now()}`,
          createdAt: d.created_at
        }));
      }
    } catch {}

    const localOrders = getLocalOrders();
    if (userId) {
      return localOrders.filter(o => o.userId === userId);
    }
    return localOrders;
  },

  async createOrder(order: Order): Promise<Order> {
    const o = localStorage.getItem('academy_orders');
    const localOrders: Order[] = o ? JSON.parse(o) : [];
    localOrders.push(order);
    localStorage.setItem('academy_orders', JSON.stringify(localOrders));

    try {
      await supabase.from('orders').insert({
        id: order.id,
        user_id: order.userId,
        course_id: order.courseId,
        course_title: order.courseTitle,
        price: order.price,
        payment_method: order.paymentMethod,
        payment_status: order.paymentStatus,
        invoice_number: order.invoiceNumber,
        created_at: order.createdAt
      });
    } catch {}
    return order;
  },

  // ---------------- REVIEWS ----------------
  async getReviews(courseId: string): Promise<Review[]> {
    const getLocalReviews = (): Review[] => {
      const r = localStorage.getItem('academy_reviews');
      return r ? JSON.parse(r) : [
        {
          id: 'base-rev-1',
          userId: 'usr-1',
          userName: 'Muhammad Ali',
          userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
          courseId: 'course-react-fullstack',
          rating: 5,
          comment: 'Perfect step-by-step curriculum! The Real Dev tools and Next.js segments are incredible.',
          createdAt: new Date(Date.now() - 4 * 86400000).toISOString()
        },
        {
          id: 'base-rev-2',
          userId: 'usr-2',
          userName: 'Ayesha Khan',
          userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
          courseId: 'course-react-fullstack',
          rating: 5,
          comment: 'Outstanding project quality. Easily worth ten times the discount price.',
          createdAt: new Date(Date.now() - 2 * 86400000).toISOString()
        }
      ];
    };

    try {
      const { data, error } = await supabase.from('reviews').select('*').eq('course_id', courseId);
      if (!error && data && data.length > 0) {
        return data.map((d: any) => ({
          id: d.id,
          userId: d.user_id,
          userName: d.user_name || 'Anonymous Learner',
          userAvatar: d.user_avatar,
          courseId: d.course_id,
          rating: d.rating,
          comment: d.comment,
          createdAt: d.created_at
        }));
      }
    } catch {}

    const localReviews = getLocalReviews();
    return localReviews.filter(r => r.courseId === courseId);
  },

  async addReview(review: Review): Promise<Review> {
    const r = localStorage.getItem('academy_reviews');
    const localReviews: Review[] = r ? JSON.parse(r) : [];
    localReviews.push(review);
    localStorage.setItem('academy_reviews', JSON.stringify(localReviews));

    try {
      await supabase.from('reviews').insert({
        id: review.id,
        user_id: review.userId,
        user_name: review.userName,
        user_avatar: review.userAvatar,
        course_id: review.courseId,
        rating: review.rating,
        comment: review.comment,
        created_at: review.createdAt
      });
    } catch {}
    return review;
  },

  // ---------------- WISHLIST ----------------
  async getWishlist(userId: string): Promise<WishlistItem[]> {
    const getLocalWish = (): WishlistItem[] => {
      const w = localStorage.getItem('academy_wishlist');
      return w ? JSON.parse(w) : [];
    };
    try {
      const { data, error } = await supabase.from('wishlists').select('*').eq('user_id', userId);
      if (!error && data) {
        return data.map((d: any) => ({
          id: d.id,
          userId: d.user_id,
          courseId: d.course_id
        }));
      }
    } catch {}
    return getLocalWish().filter(w => w.userId === userId);
  },

  async toggleWishlist(userId: string, courseId: string): Promise<boolean> {
    const w = localStorage.getItem('academy_wishlist');
    let localWish: WishlistItem[] = w ? JSON.parse(w) : [];
    const idx = localWish.findIndex(item => item.userId === userId && item.courseId === courseId);
    let isAdded = false;

    if (idx !== -1) {
      localWish.splice(idx, 1);
    } else {
      localWish.push({
        id: `wish-${Date.now()}`,
        userId,
        courseId
      });
      isAdded = true;
    }
    localStorage.setItem('academy_wishlist', JSON.stringify(localWish));

    try {
      if (!isAdded) {
        await supabase.from('wishlists').delete().eq('user_id', userId).eq('course_id', courseId);
      } else {
        await supabase.from('wishlists').insert({
          id: `wish-${Date.now()}`,
          user_id: userId,
          course_id: courseId
        });
      }
    } catch {}

    return isAdded;
  },

  // ---------------- PROGRESS ----------------
  async getProgress(userId: string, courseId: string): Promise<Progress | null> {
    const getLocalProg = (): Progress[] => {
      const p = localStorage.getItem('academy_progress');
      return p ? JSON.parse(p) : [];
    };

    try {
      const { data, error } = await supabase.from('progress').select('*').eq('user_id', userId).eq('course_id', courseId).single();
      if (!error && data) {
        return {
          id: data.id,
          userId: data.user_id,
          courseId: data.course_id,
          completedLessons: data.completed_lessons || [],
          quizScore: data.quiz_score,
          completedAt: data.completed_at
        };
      }
    } catch {}

    const localP = getLocalProg();
    return localP.find(p => p.userId === userId && p.courseId === courseId) || null;
  },

  async updateProgress(progress: Progress): Promise<Progress> {
    const p = localStorage.getItem('academy_progress');
    let localPs: Progress[] = p ? JSON.parse(p) : [];
    const idx = localPs.findIndex(x => x.userId === progress.userId && x.courseId === progress.courseId);
    if (idx !== -1) {
      localPs[idx] = progress;
    } else {
      localPs.push(progress);
    }
    localStorage.setItem('academy_progress', JSON.stringify(localPs));

    try {
      await supabase.from('progress').upsert({
        id: progress.id,
        user_id: progress.userId,
        course_id: progress.courseId,
        completed_lessons: progress.completedLessons,
        quiz_score: progress.quizScore,
        completed_at: progress.completedAt
      });
    } catch {}
    return progress;
  },

  // ---------------- CERTIFICATES ----------------
  async getCertificates(userId: string): Promise<Certificate[]> {
    const getLocalCerts = (): Certificate[] => {
      const c = localStorage.getItem('academy_certs');
      return c ? JSON.parse(c) : [];
    };

    try {
      const { data, error } = await supabase.from('certificates').select('*').eq('user_id', userId);
      if (!error && data) {
        return data.map((d: any) => ({
          id: d.id,
          userId: d.user_id,
          userName: d.user_name || 'Alumnus',
          courseId: d.course_id,
          courseTitle: d.course_title,
          certificateId: d.certificate_id,
          completionDate: d.completion_date,
          qrCodeValue: d.qr_value || ''
        }));
      }
    } catch {}

    return getLocalCerts().filter(c => c.userId === userId);
  },

  async createCertificate(certificate: Certificate): Promise<Certificate> {
    const c = localStorage.getItem('academy_certs');
    let localCerts: Certificate[] = c ? JSON.parse(c) : [];
    localCerts.push(certificate);
    localStorage.setItem('academy_certs', JSON.stringify(localCerts));

    try {
      await supabase.from('certificates').insert({
        id: certificate.id,
        user_id: certificate.userId,
        user_name: certificate.userName,
        course_id: certificate.courseId,
        course_title: certificate.courseTitle,
        certificate_id: certificate.certificateId,
        completion_date: certificate.completionDate,
        qr_value: certificate.qrCodeValue
      });
    } catch {}
    return certificate;
  },

  // ---------------- COUPONS ----------------
  getCoupons(): Coupon[] {
    const c = localStorage.getItem('academy_coupons');
    if (c) return JSON.parse(c);
    const standard: Coupon[] = [
      { code: 'STUDIO30', discountPercent: 30, description: '30% Off on Academy Grand Opening!' },
      { code: 'NEXTLEVEL', discountPercent: 50, description: 'Exclusive 50% discount on Advanced Track!' },
      { code: 'CODESTUDIO100', discountPercent: 100, description: '100% Free scholarship tier!' }
    ];
    localStorage.setItem('academy_coupons', JSON.stringify(standard));
    return standard;
  },

  saveCoupons(coupons: Coupon[]) {
    localStorage.setItem('academy_coupons', JSON.stringify(coupons));
  },

  // ---------------- USERS (ADMIN VISIBILITY) ----------------
  async getUsersAdminList(): Promise<UserProfile[]> {
    const local = getLocalProfiles();
    return local;
  }
};
