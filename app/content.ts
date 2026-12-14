export const profile = {
  linkedin: "https://www.linkedin.com/in/krish-sahu-iitkgp/",
  github: "https://github.com/krish-23CH10035",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "krish79093573@gmail.com",
  resume: process.env.NEXT_PUBLIC_RESUME_URL,
};

export type Project = {
  title: string;
  category: string;
  description: string;
  stack: string[];
  details: string[];
  art: "wave" | "sphere" | "network" | "terminal" | "memory";
  github?: string;
  demo?: string;
};

export const projects: Project[] = [
  {
    title: "AI Interviewer Platform", category: "REAL-TIME AI", art: "wave",
    description: "Personalized technical interviews generated from resumes and GitHub repositories, with real-time audio and video analysis.",
    stack: ["Bun.js", "PostgreSQL", "Llama 3", "WebRTC", "faster-whisper", "MediaPipe"],
    details: ["4× higher HTTP throughput and 30% lower memory usage compared with standard Node.js.", "Llama 3 question generation exceeding 100 tokens per second.", "Real-time WebRTC audio processing and 4× faster transcription using faster-whisper.", "Facial micro-expression analysis at 60 FPS using MediaPipe."],
  },
  {
    title: "NovaMind AI", category: "GENERATIVE AI", art: "sphere",
    description: "A full-stack AI SaaS platform with six generative tools, a freemium model and a community gallery.",
    stack: ["React", "Express", "PostgreSQL", "Groq", "Llama 3", "Clerk", "Cloudinary"],
    details: ["250+ article and image generations.", "Server-Sent Events stream live generation.", "Clerk authentication, freemium access and a community gallery.", "Deployment using Vercel and Docker."],
  },
  {
    title: "BitTorrent Client", category: "SYSTEMS ENGINEERING", art: "network",
    github: "https://github.com/krish-23CH10035/Bittorrent-Client-",
    description: "A custom C++ client for peer-to-peer file sharing, with verified writes and concurrent peer connections.",
    stack: ["C++20", "Networking", "SHA-1", "HTTP", "UDP", "BEP 15"],
    details: ["Custom Bencode parser and encoder with SHA-1 verified disk writes.", "Rarest-first piece selection and 5–10 pipelined requests per peer.", "20–50+ concurrent peer connections.", "Exponential backoff and automatic peer blacklisting."],
  },
  {
    title: "Custom Shell", category: "SYSTEMS ENGINEERING", art: "terminal",
    github: "https://github.com/krish-23CH10035/Custom-Shell",
    description: "A C++ shell that implements core Linux terminal operations, from pipelines to background jobs.",
    stack: ["C++", "Linux", "fork()", "execvp()", "dup2()", "pipe()", "poll()", "Signals"],
    details: ["Process execution and I/O stream redirection.", "Background jobs and inter-process communication.", "Wildcard expansion, command history and file-lock detection."],
  },
  {
    title: "Personal AI Assistant", category: "AGENTIC AI", art: "memory",
    description: "A productivity assistant that helps manage goals, check in on progress and retrieve private reflections.",
    stack: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "pgvector", "RAG"],
    details: ["Goal and milestone management with weekly progress tracking.", "Retrieval-augmented access to personal notes and contextual LLM suggestions.", "Validated tool calls and approval-based updates."],
  },
];

export const experience = [
  {
    company: "Auditoria.AI", role: "Software Development Intern", dates: "May 2026 – July 2026",
    details: ["Developed a React and Node.js ERP Sync Dashboard for 750+ tenants.", "Built SQL metrics and API-backed analytics for sync health, reconciliation and filtering.", "Cut lookup time from approximately five minutes to 15 seconds on 21M rows using time filters, LIMIT and chunking.", "Used Docker and Jenkins for DEV, STAGE and PROD deployments and performed functional, integration and cURL-based testing.", "Earned a full-time Software Developer pre-placement offer."],
  },
  {
    company: "QuickGroww.ai", role: "Search Specialist", dates: "March 2026 – April 2026",
    details: ["Optimized B2B presence across ChatGPT, Gemini and Perplexity.", "Developed AI-driven semantic search content strategies.", "Created analytics workflows for search visibility and buyer intent."],
  },
  {
    company: "Patel Hall of Residence", role: "Secretary, Alumni Affairs", dates: "September 2024 – June 2025",
    details: ["Coordinated alumni engagement and events at IIT Kharagpur with the media and sponsorship teams.", "Helped negotiate a barter deal for a blood donation drive and participated in community donation initiatives."],
  },
  {
    company: "Shaurya, IIT Kharagpur", role: "Publicity and Marketing Subhead", dates: "June 2024 – May 2025",
    details: ["Worked on publicity and marketing for the annual sports fest and contributed to campus ambassador outreach.", "Helped coordinate events, webinars, digital content and event logistics."],
  },
];

export const skills = [
  { name: "Programming", items: ["C", "C++", "Python", "JavaScript", "TypeScript"], related: ["BitTorrent Client", "Custom Shell", "Personal AI Assistant"] },
  { name: "Frontend", items: ["React.js", "Next.js", "HTML", "CSS", "Tailwind CSS"], related: ["NovaMind AI", "Personal AI Assistant", "Auditoria.AI"] },
  { name: "Backend", items: ["Node.js", "Express.js", "Bun.js", "FastAPI"], related: ["AI Interviewer Platform", "NovaMind AI", "Personal AI Assistant", "Auditoria.AI"] },
  { name: "Databases", items: ["PostgreSQL", "MySQL", "MongoDB"], related: ["AI Interviewer Platform", "NovaMind AI", "Personal AI Assistant"] },
  { name: "Tools", items: ["Git", "GitHub", "Docker", "AWS", "Jenkins", "Postman", "Swagger", "VS Code"], related: ["NovaMind AI", "Auditoria.AI"] },
  { name: "Core Computer Science", items: ["Data Structures and Algorithms", "OOP", "DBMS", "Operating Systems", "Computer Networks"], related: ["BitTorrent Client", "Custom Shell"] },
  { name: "Artificial Intelligence", items: ["LLMs", "RAG", "Generative AI", "AI agents"], related: ["AI Interviewer Platform", "NovaMind AI", "Personal AI Assistant", "QuickGroww.ai"] },
];

export const achievements = [
  ["750+", "DSA problems solved"],
  ["Silver", "Inter-Hall Yoga General Championship, IIT Kharagpur"],
  ["3rd", "Autonomous robotics maze-solving competition among 40+ teams"],
  ["4th", "Athletics relay race at IIT Kharagpur"],
  ["Oracle", "OCI 2025 Certified AI & Generative AI Professional"],
  ["Oracle", "Certified Foundations Associate"],
];

export const skillLinks: Record<string, string[]> = {
  "C++": ["BitTorrent Client", "Custom Shell"],
  "TypeScript": ["Personal AI Assistant"],
  "React.js": ["NovaMind AI", "Auditoria.AI"],
  "Next.js": ["Personal AI Assistant"],
  "Node.js": ["Auditoria.AI"],
  "Express.js": ["NovaMind AI"],
  "Bun.js": ["AI Interviewer Platform"],
  "FastAPI": ["Personal AI Assistant"],
  "PostgreSQL": ["AI Interviewer Platform", "NovaMind AI", "Personal AI Assistant"],
  "Docker": ["NovaMind AI", "Auditoria.AI"],
  "Jenkins": ["Auditoria.AI"],
  "Operating Systems": ["Custom Shell"],
  "Computer Networks": ["BitTorrent Client"],
  "LLMs": ["AI Interviewer Platform", "NovaMind AI", "Personal AI Assistant"],
  "RAG": ["Personal AI Assistant"],
  "Generative AI": ["AI Interviewer Platform", "NovaMind AI"],
  "AI agents": ["Personal AI Assistant"],
};

export const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
