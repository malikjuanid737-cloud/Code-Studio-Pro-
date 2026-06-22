import { Course } from '../types';

export const INITIAL_COURSES: Course[] = [
  {
    id: 'course-react-fullstack',
    title: 'Full-Stack React & Next.js Super-App Masterclass',
    description: 'Master React, Next.js, TypeScript, Tailwind CSS, and Node.js. Build production-grade SaaS systems with durable cloud persistence and real-time state management.',
    category: 'Full Stack Development',
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=700',
    instructorName: 'Dr. Sarah Vance',
    instructorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    instructorExp: 'Ex-Netflix Staff Engineer, 12+ Years teaching Web Architectures',
    price: 199,
    discountPrice: 29,
    rating: 4.9,
    studentCount: 15420,
    duration: '48 Hours',
    level: 'Intermediate',
    bestseller: true,
    learningOutcomes: [
      'Build scalable, SEO-optimized production applications using Next.js App Router',
      'Architect and manage server-side API routers using clean controllers and service states',
      'Deploy full-stack apps to cloud containers (Cloud Run) with secure environment variables',
      'Implement real-time server-sent events, OAuth user verification, and robust checkout structures'
    ],
    requirements: [
      'Basic rendering skills in HTML and CSS',
      'Understanding of fundamental JavaScript structures (const, array filters, arrow functions)'
    ],
    curriculum: [
      {
        id: 'mod-1',
        title: 'Core React & Modern Hooks Systems',
        lessons: [
          { id: 'les-1-1', title: 'Course Roadmap & Workspace Setup', duration: '12:40', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPreview: true },
          { id: 'les-1-2', title: 'React 19 Rendering Life Cycle', duration: '24:15', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPreview: false },
          { id: 'les-1-3', title: 'State Masterclass: Deeply Nested Immutable State', duration: '35:10', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPreview: false }
        ]
      },
      {
        id: 'mod-2',
        title: 'Next.js App Router Architecture & Security',
        lessons: [
          { id: 'les-2-1', title: 'Dynamic Routes & Catch-All Slots', duration: '18:50', videoUrl: 'https://www.w3schools.com/html/movie.mp4', isPreview: true },
          { id: 'les-2-2', title: 'Server Components vs Client Components', duration: '28:10', videoUrl: 'https://www.w3schools.com/html/movie.mp4', isPreview: false },
          { id: 'les-2-3', title: 'Data Mutating via Secure Server Actions', duration: '32:45', videoUrl: 'https://www.w3schools.com/html/movie.mp4', isPreview: false }
        ]
      },
      {
        id: 'mod-3',
        title: 'Final Assessment & Portfolio Capstone',
        lessons: [
          { id: 'les-3-1', title: 'Building a Full-Scale Real-Time E-Commerce Engine', duration: '45:00', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPreview: false },
          { id: 'les-3-2', title: 'Capstones - Deployment, Domains & CDN Optimization', duration: '18:22', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPreview: false }
        ]
      }
    ]
  },
  {
    id: 'course-ai-ml',
    title: 'Generative AI & LLM Engineering with Gemini API',
    description: 'Build production-ready smart agents using Multi-modal LLMs, Semantic Grounding, Function Calling, and Structured Outputs. Leverage the official Google GenAI SDK.',
    category: 'AI & Machine Learning',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&q=80&w=700',
    instructorName: 'Prof. Marcus Chen',
    instructorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    instructorExp: 'Ex-Google Brain Scientist, Research Fellow at Stanford AI Lab',
    price: 249,
    discountPrice: 49,
    rating: 4.85,
    studentCount: 8940,
    duration: '32 Hours',
    level: 'Advanced',
    bestseller: true,
    learningOutcomes: [
      'Create sophisticated intelligent chatbots that parse multimodal files, video, audio',
      'Implement real-time tools via system instructions and secure Function Calling parameters',
      'Optimize AI behaviors to produce high-fidelity structured JSON matching TypeScript models',
      'Establish enterprise-grade semantic retrieval using Vector index embeddings'
    ],
    requirements: [
      'Intermediate Javascript / Typescript expertise',
      'Familiarity with asynchronous Promise handling and server environments'
    ],
    curriculum: [
      {
        id: 'mod-ai-1',
        title: 'Multi-Modal Models & Google GenAI SDK',
        lessons: [
          { id: 'les-ai-1-1', title: 'Welcome to Generative AI Engineering', duration: '15:20', videoUrl: 'https://www.w3schools.com/html/movie.mp4', isPreview: true },
          { id: 'les-ai-1-2', title: 'Google GenAI SDK Setup & Core Aliases', duration: '28:10', videoUrl: 'https://www.w3schools.com/html/movie.mp4', isPreview: false }
        ]
      },
      {
        id: 'mod-ai-2',
        title: 'Structured Outputs, Function Calling & Grounding',
        lessons: [
          { id: 'les-ai-2-1', title: 'Guaranteeing Type-Safe Outputs with JSON Schemas', duration: '34:40', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPreview: true },
          { id: 'les-ai-2-2', title: 'Developing Self-Correcting Agentic Core Loops', duration: '42:15', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPreview: false }
        ]
      }
    ]
  },
  {
    id: 'course-cybersecurity',
    title: 'Ethical Hacking & Modern Network Pen-testing',
    description: 'Learn offensive cyber tactics, reverse engineering, web application vulnerabilities, and modern defense frameworks to become a certified certified professional hacker.',
    category: 'Ethical Hacking',
    thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=700',
    instructorName: 'Sanjay "Apex" Patel',
    instructorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
    instructorExp: 'Certified Pen-tester, Ex-Military Cyber Defense Consultant',
    price: 189,
    discountPrice: 35,
    rating: 4.78,
    studentCount: 6510,
    duration: '28 Hours',
    level: 'Beginner',
    bestseller: false,
    learningOutcomes: [
      'Locate and dissect critical OWASP Top 10 web vulnerabilities dynamically',
      'Conduct authorized multi-host network security scans using industry tools',
      'Understand password hashing patterns, salted keys, and cryptography models',
      'Implement defensive patterns to patch buffer overflows, XSS, and injection risks'
    ],
    requirements: [
      'Basic knowledge of virtual environments',
      'Familiarity with terminal commands (cd, ls, grep, curl)'
    ],
    curriculum: [
      {
        id: 'mod-sec-1',
        title: 'Information Gathering & Footprinting',
        lessons: [
          { id: 'les-sec-1-1', title: 'The Ethical Hacking Paradigm & Legal bounds', duration: '18:50', videoUrl: 'https://www.w3schools.com/html/movie.mp4', isPreview: true },
          { id: 'les-sec-1-2', title: 'Dynamic DNS, WHOIS & Passive recon strategies', duration: '22:15', videoUrl: 'https://www.w3schools.com/html/movie.mp4', isPreview: false }
        ]
      },
      {
        id: 'mod-sec-2',
        title: 'Exploitation & Post-Exploitation Tactics',
        lessons: [
          { id: 'les-sec-2-1', title: 'Dissecting XSS, SQLi & Broken Token Verification', duration: '35:40', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPreview: true },
          { id: 'les-sec-2-2', title: 'Advanced Payloads & Evading Intrusion Controls', duration: '41:10', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPreview: false }
        ]
      }
    ]
  },
  {
    id: 'course-flutter',
    title: 'Flutter & Dart: Cross-Platform Native Apps',
    description: 'Code once, deploy everywhere. Create visually premium micro-apps for iOS, Android, Desktop, and Web from a single high-performance codebase.',
    category: 'Flutter Development',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=700',
    instructorName: 'Gabriella Rossi',
    instructorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    instructorExp: 'Google Developer Expert (GDE) for Flutter & Dart technologies',
    price: 159,
    discountPrice: 24,
    rating: 4.82,
    studentCount: 4210,
    duration: '38 Hours',
    level: 'Beginner',
    bestseller: false,
    learningOutcomes: [
      'Design advanced custom canvas assets using Flutter CustomPainter layouts',
      'Manage complex multi-tier states leveraging Bloc and Provider libraries',
      'Integrate device natives including localized camera, GPS trackers, and offline files',
      'Publish compiled bundle apps to App Store and Google Play Store frameworks'
    ],
    requirements: [
      'Access to a Windows, macOS or Linux laptop with compiler configs enabled'
    ],
    curriculum: [
      {
        id: 'mod-flut-1',
        title: 'Introduction to Dart & Object-Oriented paradigms',
        lessons: [
          { id: 'les-flut-1-1', title: 'Why Flutter? Benchmarking Dart vs React Native', duration: '14:20', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPreview: true },
          { id: 'les-flut-1-2', title: 'Dart syntax: Sound Null Safety & Mixins', duration: '29:40', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPreview: false }
        ]
      }
    ]
  },
  {
    id: 'course-uiux',
    title: 'Advanced UI UX: Figma-to-Code Engineering',
    description: 'Learn modern visual rules, visual hierarchy, layout rhythms, grid tokens, typography systemics, and rapid high-fidelity prototyping setups.',
    category: 'UI UX Design',
    thumbnail: 'https://images.unsplash.com/photo-1561070791-26c113006238?auto=format&fit=crop&q=80&w=700',
    instructorName: 'Kenji Suzuki',
    instructorAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150',
    instructorExp: 'Ex-Lead Designer at Spotify and IDEO UI Strategist',
    price: 149,
    discountPrice: 19,
    rating: 4.91,
    studentCount: 7120,
    duration: '22 Hours',
    level: 'All Levels',
    bestseller: true,
    learningOutcomes: [
      'Build comprehensive visual layouts aligned to auto-layout flex grids',
      'Formulate beautiful style guides incorporating balanced typography matching Inter/Grotesk systems',
      'Validate UI flows with rich user-testing analytics and dynamic high-fidelity clickboards',
      'Translate designs into clean HTML/Tailwind classes preserving pixel accuracy'
    ],
    requirements: [
      'A free personal Figma account',
      'No background coding prerequisites'
    ],
    curriculum: [
      {
        id: 'mod-ui-1',
        title: 'Visual Hierarchy & Space Ratios',
        lessons: [
          { id: 'les-ui-1-1', title: 'Contrast as Information: Sizing, Weight, Color rules', duration: '16:50', videoUrl: 'https://www.w3schools.com/html/movie.mp4', isPreview: true },
          { id: 'les-ui-1-2', title: 'Designing High-Conversion Checkout Stages', duration: '25:12', videoUrl: 'https://www.w3schools.com/html/movie.mp4', isPreview: false }
        ]
      }
    ]
  }
];
