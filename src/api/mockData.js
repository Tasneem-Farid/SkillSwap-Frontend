export const initialSkills = [
  {
    id: 1,
    title: 'تطوير واجهات المستخدم بـ Vue.js 3 و Tailwind',
    category: 'البرمجة والتطوير',
    level: 'خبير',
    description: 'أستطيع تدريبك على بناء تطبيقات صفحة واحدة (SPA) مع معالجة الحالة بواسطة Pinia والتعامل مع واجهات البرمجة APIs.',
    userName: 'سارة خالد',
    userImage: 'https://i.pravatar.cc/150?img=47',
    userId: 2,
    rating: 4.9
  },
  {
    id: 2,
    title: 'أساسيات المحادثة باللغة الألمانية (المستوى A1)',
    category: 'اللغات والترجمة',
    level: 'متوسط',
    description: 'جلسات تطبيقية لممارسة التحدث باللغة الألمانية، واكتساب نطق الحروف والكلمات الأكثر استخداماً.',
    userName: 'عمر التميمي',
    userImage: 'https://i.pravatar.cc/150?img=12',
    userId: 3,
    rating: 4.7
  },
  {
    id: 3,
    title: 'تصميم تجربة وواجهة المستخدم على Figma',
    category: 'التصميم والجرافيك',
    level: 'خبير',
    description: 'بناء أنظمة التصميم (Design Systems)، النماذج التفاعلية التفاعلية، وتجهيز الملفات للمطورين.',
    userName: 'منى القحطاني',
    userImage: 'https://i.pravatar.cc/150?img=44',
    userId: 4,
    rating: 5.0
  }
];

export const initialRequests = [
  {
    id: 1,
    senderName: 'محمد الشهري',
    senderId: 5,
    receiverName: 'أحمد محمود',
    receiverId: 1,
    requestedSkill: 'تطوير واجهات المستخدم بـ Vue.js 3 و Tailwind',
    offeredSkill: 'تحسين محركات البحث SEO',
    status: 'pending',
    date: '2026-03-28'
  }
];

export const initialReports = [
  {
    id: 1,
    skillId: 2,
    skillTitle: 'أساسيات المحادثة باللغة الألمانية (المستوى A1)',
    author: 'عمر التميمي',
    reason: 'عدم الالتزام بمواعيد الجلسات التبادلية المتفق عليها.'
  }
];
export const initialUsers = [
  {
    id: 1,
    name: 'تسنيم فريد ',
    email: 'ahmad@skillswap.com',
    image: 'https://dynamic-media-cdn.tripadvisor.com/media/photo-o/32/38/d5/46/caption.jpg?h=-1&s=1&w=1200',
    role: 'admin',
    bio: 'مدير منصة SkillSwap، مهتم بتبادل المعرفة وتطوير مهارات المجتمع.',
    desiredSkills: ['التسويق الرقمي', 'اللغة الإنجليزية'],
    joinedDate: '2026-01-15'
  },
  {
    id: 2,
    name: 'سارة خالد',
    email: 'sara@skillswap.com',
    image: 'https://i.pravatar.cc/150?img=47',
    role: 'user',
    bio: 'مطورة واجهات مستخدم، أحب مشاركة خبرتي في Vue.js وتعلم مهارات جديدة.',
    desiredSkills: ['التصميم UI/UX', 'اللغة الإنجليزية'],
    joinedDate: '2026-02-10'
  },
  {
    id: 3,
    name: 'عمر التميمي',
    email: 'omar@skillswap.com',
    image: 'https://i.pravatar.cc/150?img=12',
    role: 'user',
    bio: 'مهتم باللغات وتعلم الثقافات المختلفة، وأقدم جلسات لممارسة اللغة الألمانية.',
    desiredSkills: ['البرمجة', 'التصميم الجرافيكي'],
    joinedDate: '2026-02-18'
  },
  {
    id: 4,
    name: 'منى القحطاني',
    email: 'mona@skillswap.com',
    image: 'https://i.pravatar.cc/150?img=44',
    role: 'user',
    bio: 'مصممة UI/UX، أشارك خبرتي في تصميم الواجهات والنماذج باستخدام Figma.',
    desiredSkills: ['Vue.js', 'كتابة المحتوى'],
    joinedDate: '2026-03-01'
  },
  {
    id: 5,
    name: 'محمد الشهري',
    email: 'mohammed@skillswap.com',
    image: 'https://i.pravatar.cc/150?img=11',
    role: 'user',
    bio: 'مهتم بالتسويق الرقمي وتحسين محركات البحث وتطوير مهاراتي التقنية.',
    desiredSkills: ['تطوير الواجهات', 'اللغة الإنجليزية'],
    joinedDate: '2026-03-15'
  }
];