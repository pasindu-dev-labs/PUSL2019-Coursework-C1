/**
 * AI FreelanceHub — Client-Side Data Store & Avatar Assets
 * Mirrors the PUSL2019 database entities:
 * Freelancers, Clients, AI Skills, AI Services, Projects,
 * Proposals, Assignments, Payments, and Reviews.
 */

function makeAvatarSvg(initials, bgHex, accentHex) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgHex}"/>
        <stop offset="100%" stop-color="${accentHex}"/>
      </linearGradient>
    </defs>
    <rect width="80" height="80" rx="40" fill="url(#g)"/>
    <circle cx="40" cy="31" r="14" fill="rgba(255,255,255,0.22)"/>
    <path d="M18 72c2-14 12-20 22-20s20 6 22 20" fill="rgba(255,255,255,0.18)"/>
    <text x="40" y="47" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700" fill="#ffffff">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

window.AIHubData = {
  avatars: {
    sarah: makeAvatarSvg("MS", "#1e3a8a", "#2563eb"),
    marcus: makeAvatarSvg("PN", "#0f172a", "#334155"),
    yuki: makeAvatarSvg("SN", "#0369a1", "#0ea5e9"),
    emily: makeAvatarSvg("EP", "#312e81", "#4f46e5"),
    david: makeAvatarSvg("DK", "#065f46", "#10b981"),
    priya: makeAvatarSvg("PN", "#7c2d12", "#ea580c")
  },

  categories: [
    { id: "gen-ai", name: "Generative AI", count: "240+ specialists", icon: "sparkles", bg: "#dcfce7", color: "#15803d" },
    { id: "ml", name: "Machine learning", count: "380+ specialists", icon: "cpu", bg: "#e0f2fe", color: "#0369a1" },
    { id: "cv", name: "Computer vision", count: "180+ specialists", icon: "eye", bg: "#dbeafe", color: "#1d4ed8" },
    { id: "ds", name: "Data science", count: "420+ specialists", icon: "trending", bg: "#eff6ff", color: "#2563eb" },
    { id: "nlp", name: "NLP & language", count: "210+ specialists", icon: "message", bg: "#f3e8ff", color: "#7e22ce" }
  ],

  freelancers: [
    {
      id: "fl-1",
      name: "Moshitha Sejan",
      avatarKey: "sarah",
      role: "Generative AI & LLM Engineer",
      shortRole: "LLM Engineer",
      location: "San Francisco, US",
      language: "English",
      timezone: "UTC-08:00",
      rating: 4.9,
      reviewsCount: 48,
      jobSuccess: "100%",
      hourlyRate: 95,
      badge: "Top rated",
      available: "Available now",
      experienceLevel: "Expert",
      primaryCategory: "Generative AI",
      bio: "I turn complex language model ideas into reliable production systems.",
      skills: ["Python", "OpenAI", "LangChain", "RAG", "Pinecone", "MLOps"],
      totalEarned: "$80k+",
      projectsDelivered: 52,
      yearsExp: "6+ years"
    },
    {
      id: "fl-2",
      name: "Pasindu Nimsara",
      avatarKey: "marcus",
      role: "Machine Learning Engineer",
      shortRole: "ML Specialist",
      location: "London, UK",
      language: "English",
      timezone: "UTC+00:00",
      rating: 4.9,
      reviewsCount: 48,
      jobSuccess: "99%",
      hourlyRate: 85,
      badge: "Top rated",
      available: "Available now",
      experienceLevel: "Expert",
      primaryCategory: "Machine learning",
      bio: "From messy data to models that make a measurable business impact.",
      skills: ["Python", "OpenAI", "LangChain", "PyTorch", "MLOps", "AWS"],
      totalEarned: "$64k+",
      projectsDelivered: 41,
      yearsExp: "5+ years"
    },
    {
      id: "fl-3",
      name: "Sadew nishedya",
      avatarKey: "yuki",
      role: "AI Product & Automation Expert",
      shortRole: "AI Product Expert",
      location: "Singapore",
      language: "English, Japanese",
      timezone: "UTC+08:00",
      rating: 4.9,
      reviewsCount: 48,
      jobSuccess: "100%",
      hourlyRate: 110,
      badge: "Top rated",
      available: "Available now",
      experienceLevel: "Expert",
      primaryCategory: "Generative AI",
      bio: "I help teams design and automate better customer experiences.",
      skills: ["Python", "OpenAI", "LangChain", "AI agents", "Make", "UX strategy"],
      totalEarned: "$110k+",
      projectsDelivered: 63,
      yearsExp: "7+ years"
    },
    {
      id: "fl-4",
      name: "David Kim",
      avatarKey: "david",
      role: "Computer Vision & Edge AI Engineer",
      shortRole: "CV Engineer",
      location: "Toronto, Canada",
      language: "English",
      timezone: "UTC-05:00",
      rating: 4.8,
      reviewsCount: 31,
      jobSuccess: "98%",
      hourlyRate: 90,
      badge: "Top rated",
      available: "Within 2 weeks",
      experienceLevel: "Intermediate",
      primaryCategory: "Computer vision",
      bio: "Real-time object detection, OCR pipelines, and edge deployment for retail & robotics.",
      skills: ["PyTorch", "YOLO", "OpenCV", "TensorRT"],
      totalEarned: "$48k+",
      projectsDelivered: 29,
      yearsExp: "4+ years"
    }
  ],

  projects: [
    {
      id: "proj-1",
      title: "AI customer support agent",
      category: "Generative AI",
      client: "Layers",
      industry: "SaaS & technology",
      location: "San Francisco, US",
      postedAgo: "Posted 2 hours ago",
      budgetLabel: "$5,000–$8,000",
      budgetBucket: "5k-10k",
      contractType: "Fixed price",
      experienceLevel: "Expert",
      duration: "4–6 weeks",
      paymentVerified: true,
      proposalsCount: 12,
      shortlistingDate: "Nov 25, 2026",
      description: "Build a RAG-powered support agent using our help center. We need an experienced engineer to design, evaluate and deploy a reliable solution.",
      skills: ["OpenAI", "LangChain", "Python", "Pinecone", "RAG"]
    },
    {
      id: "proj-2",
      title: "Fine-tune an LLM for legal document analysis",
      category: "Generative AI",
      client: "Quotient",
      industry: "Legal technology",
      location: "New York, US",
      postedAgo: "Posted 3 hours ago",
      budgetLabel: "$6,000–$9,000",
      budgetBucket: "5k-10k",
      contractType: "Fixed price",
      experienceLevel: "Expert",
      duration: "6–8 weeks",
      paymentVerified: true,
      proposalsCount: 8,
      shortlistingDate: "Nov 28, 2026",
      description: "Help our legal team extract clauses and summarize agreements with a private language model. Strong evaluation experience is essential.",
      skills: ["LLMs", "Fine-tuning", "Hugging Face"]
    },
    {
      id: "proj-3",
      title: "Build a multi-agent research assistant",
      category: "Generative AI",
      client: "Catalog",
      industry: "Research & analytics",
      location: "London, UK",
      postedAgo: "Posted 4 hours ago",
      budgetLabel: "$5,000–$7,500",
      budgetBucket: "5k-10k",
      contractType: "Fixed price",
      experienceLevel: "Expert",
      duration: "4–6 weeks",
      paymentVerified: true,
      proposalsCount: 16,
      shortlistingDate: "Nov 29, 2026",
      description: "Design an agentic workflow that finds sources, synthesizes findings and produces cited reports for our customer insights team.",
      skills: ["AI agents", "LangGraph", "Python"]
    },
    {
      id: "proj-4",
      title: "Predictive analytics pipeline",
      category: "Machine learning",
      client: "Quotient",
      industry: "B2B SaaS",
      location: "Austin, US",
      postedAgo: "Posted 6 hours ago",
      budgetLabel: "$3,000–$5,000",
      budgetBucket: "1k-5k",
      contractType: "Fixed price",
      experienceLevel: "Intermediate",
      duration: "3–4 weeks",
      paymentVerified: true,
      proposalsCount: 9,
      shortlistingDate: "Dec 01, 2026",
      description: "Turn customer signals into actionable retention insights with automated feature engineering and weekly model retraining.",
      skills: ["Scikit-learn", "XGBoost", "Python", "SQL"]
    },
    {
      id: "proj-5",
      title: "Computer vision for retail",
      category: "Computer vision",
      client: "Circooles",
      industry: "Retail Tech",
      location: "Berlin, Germany",
      postedAgo: "Posted 1 day ago",
      budgetLabel: "$6,000–$10,000",
      budgetBucket: "5k-10k",
      contractType: "Fixed price",
      experienceLevel: "Expert",
      duration: "6–8 weeks",
      paymentVerified: true,
      proposalsCount: 11,
      shortlistingDate: "Dec 03, 2026",
      description: "Create a reliable product detection model for store shelves with automated out-of-stock alerting.",
      skills: ["PyTorch", "YOLOv8", "OpenCV", "FastAPI"]
    }
  ],

  services: [
    {
      id: "srv-1",
      theme: "theme-navy",
      eyebrow: "AI CHATBOT",
      graphicTitle: "Conversational AI",
      category: "Generative AI",
      freelancerName: "Moshitha Sejan",
      avatarKey: "sarah",
      rating: "4.9 (48)",
      title: "A production-ready AI chatbot",
      subtitle: "RAG-powered answers. Built for your business.",
      delivery: "10-day delivery · 2 revisions",
      price: "From $1,500"
    },
    {
      id: "srv-2",
      theme: "theme-cyan",
      eyebrow: "AI AUTOMATION",
      graphicTitle: "Workflow orchestration",
      category: "Automation",
      freelancerName: "Pasindu Nimsara",
      avatarKey: "marcus",
      rating: "4.9 (48)",
      title: "An intelligent automation workflow",
      subtitle: "Less busywork. More time for what matters.",
      delivery: "7-day delivery · 2 revisions",
      price: "From $800"
    },
    {
      id: "srv-3",
      theme: "theme-blue",
      eyebrow: "MACHINE LEARNING",
      graphicTitle: "Predictive intelligence",
      category: "Machine learning",
      freelancerName: "Sadew nishedya",
      avatarKey: "yuki",
      rating: "4.9 (48)",
      title: "A custom machine learning model",
      subtitle: "Better predictions, backed by your own data.",
      delivery: "14-day delivery · 2 revisions",
      price: "From $2,500"
    }
  ],

  freelancerProposals: [
    {
      id: "prop-1",
      project: "Multi-agent research assistant",
      clientCategory: "Catalog · AI agents",
      bid: "$6,500",
      submitted: "Nov 22, 2026",
      status: "Shortlisted",
      pillClass: "badge-blue",
      tab: "shortlisted",
      coverNote: "Designed a 3-agent LangGraph research pipeline with deterministic citation verification and structured JSON output."
    },
    {
      id: "prop-2",
      project: "LLM for legal document analysis",
      clientCategory: "Quotient · Generative AI",
      bid: "$7,200",
      submitted: "Nov 21, 2026",
      status: "Under review",
      pillClass: "badge-amber",
      tab: "review",
      coverNote: "Includes LoRA fine-tuning on anonymized legal clauses, benchmark evaluation harness, and private VPC deployment."
    },
    {
      id: "prop-3",
      project: "Automate customer onboarding",
      clientCategory: "Sisyphus · AI automation",
      bid: "$3,500",
      submitted: "Nov 20, 2026",
      status: "Submitted",
      pillClass: "badge-slate",
      tab: "all",
      coverNote: "End-to-end CRM enrichment and automated onboarding brief generation using webhook orchestration."
    },
    {
      id: "prop-4",
      project: "AI customer support agent",
      clientCategory: "Layers · Generative AI",
      bid: "$6,000",
      submitted: "Nov 15, 2026",
      status: "Hired",
      pillClass: "badge-green",
      tab: "shortlisted",
      coverNote: "3-milestone delivery: semantic indexing, guardrailed RAG chatbot integration, and hallucination eval suite."
    },
    {
      id: "prop-5",
      project: "Content recommendation engine",
      clientCategory: "Circooles · Machine learning",
      bid: "$4,800",
      submitted: "Nov 14, 2026",
      status: "Submitted",
      pillClass: "badge-slate",
      tab: "archived",
      coverNote: "Hybrid collaborative filtering + embedding similarity ranking with low-latency Redis caching."
    }
  ],

  activeAssignments: [
    { project: "AI customer support agent", client: "Layers", status: "In progress", statusClass: "badge-blue", progress: 65, due: "Nov 25" },
    { project: "Predictive analytics pipeline", client: "Quotient", status: "In progress", statusClass: "badge-blue", progress: 40, due: "Nov 28" },
    { project: "Intelligent document search", client: "Catalog", status: "In review", statusClass: "badge-cyan", progress: 90, due: "Nov 30" }
  ],

  paymentsLedger: [
    { id: "PAY-1042", project: "AI customer support agent", milestone: "Milestone 1: Knowledge Indexing", counterparty: "Layers (Emily Park)", amount: "$1,500", date: "Nov 18, 2026", status: "Paid", statusClass: "badge-green" },
    { id: "PAY-1043", project: "AI customer support agent", milestone: "Milestone 2: RAG Pipeline & Eval", counterparty: "Layers (Emily Park)", amount: "$2,500", date: "Due Nov 25, 2026", status: "Escrow Funded", statusClass: "badge-blue" },
    { id: "PAY-1044", project: "Intelligent document search", milestone: "Final Delivery & Handover", counterparty: "Catalog", amount: "$3,200", date: "Nov 21, 2026", status: "Pending Release", statusClass: "badge-amber" },
    { id: "PAY-1045", project: "Predictive analytics pipeline", milestone: "Milestone 1: Feature Store", counterparty: "Quotient", amount: "$1,800", date: "Nov 12, 2026", status: "Paid", statusClass: "badge-green" }
  ],

  reviews: [
    {
      author: "Emily Park",
      company: "Head of Product, Layers",
      project: "AI customer support agent",
      rating: "5.0",
      date: "Nov 2026",
      comment: "Sarah delivered an accurate RAG pipeline with clear evaluation metrics and spotless documentation. Ticket deflection jumped 42% in week one."
    },
    {
      author: "Daniel Brooks",
      company: "VP Engineering, Catalog",
      project: "Customer insights engine",
      rating: "4.9",
      date: "Oct 2026",
      comment: "Deep expertise in embeddings and vector indexing. Communicated clearly across every milestone."
    }
  ]
};
