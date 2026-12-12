export const profile = {
  name: "Zalven Dayao",
  email: "zalvendayao888@gmail.com",
  github: "https://github.com/zalven-official",
  linkedin: "https://www.linkedin.com/in/zalven-dayao-6a2480433/",
  phone: "+639916171081",
  whatsapp: "https://wa.me/639916171081",
  viber: "viber://chat?number=%2B639916171081",
  bio: "Backend software engineer and founder of Lands Horizon. I build high-concurrency Go and Rust systems for fintech and media, with a computer science background in AI and NLP research.",
};

export const site = {
  url: "https://zalven-official.github.io/zalven-official/",
  title: "Zalven Dayao — Backend Software Engineer (Go, Rust) · Portfolio",
  headline: "Backend Software Engineer",
  description:
    "Portfolio of Zalven Dayao, a backend software engineer from Quezon City, Philippines and founder of Lands Horizon. Go, Rust, distributed systems, fintech and AI tooling.",
  location: { city: "Quezon City", country: "PH", countryName: "Philippines" },
};

/** Question-and-answer pairs: shown on the page, mirrored in FAQPage JSON-LD and llms.txt. */
export const faq: { q: string; a: string }[] = [
  {
    q: "Who is Zalven Dayao?",
    a: "Zalven Dayao is a backend software engineer from Quezon City, Philippines, and the founder of Lands Horizon. He builds high-concurrency backends in Go and Rust and has worked on fintech platforms, AI and LLM tooling, and real-time game backends.",
  },
  {
    q: "What is Zalven working on now?",
    a: "Since May 2026 he has been a Backend Software Engineer (Go) at Tata Consultancy Services on the 9News Australia account, maintaining Go services, fixing bugs, resolving Snyk security tickets and working on Zuora billing (invoice history and PDF invoice download).",
  },
  {
    q: "What is Lands Horizon?",
    a: "Lands Horizon is the company Zalven founded and led as lead architect and tech lead from November 2020 to May 2026, and has advised the team since. Its cooperative digital banking platform grew to nearly 100,000 registered cooperative members after the three co-founders raised ₱2,000,000 (Philippine pesos) from investors, with a Go banking engine built for ACID compliance, plus Rust libraries and an OpenTelemetry-based observability stack.",
  },
  {
    q: "What is pdf-engine?",
    a: "pdf-engine is an open-source HTML-to-PDF engine from Lands Horizon: one Rust layout engine compiled to WebAssembly for browsers and native for Node, Electron, Tauri, Docker and the command line. It produces real vector-text PDFs with no Chromium, and it generates the résumé you can download from this site.",
  },
  {
    q: "Which technologies does Zalven use?",
    a: "Mainly Go, Rust and TypeScript with PostgreSQL, Kafka, Valkey/Redis, Kubernetes, Docker and OpenTelemetry. On the AI side: LangChain, LangGraph, RAG, MCP and FastAPI. He has also built with React, Vue, Next.js, Laravel, Flask, Django, Unity and Ruby on Rails.",
  },
  {
    q: "What AI and machine learning experience does he have?",
    a: "At MultiplAI and GenAI Labs (December 2023 to April 2025) he built MCP integrations, multimodal LLM apps with RAG, LangChain and LangGraph agents, FastAPI microservices, and fine-tuned LLAMA 2. His research covers Filipino fake news detection, COVID-19 forecasting, music genre and coffee roast classification, and cement strength prediction.",
  },
  {
    q: "Where did Zalven study?",
    a: "He earned a Bachelor of Science in Computer Science with an AI/ML and NLP specialization at New Era University in Quezon City (July 2019 to April 2023).",
  },
  {
    q: "Does he mentor or give talks?",
    a: "Yes. He has tutored and mentored students from New Era University, OLFU, AMA, Isabela State University and the University of Makati on research and coding interviews, and has been a guest speaker on version control, machine learning and agentic workflows.",
  },
  {
    q: "Can he design and build a production-grade backend on his own?",
    a: "Yes. At Lands Horizon he owned the API, infrastructure as code, system architecture and database design of an enterprise-grade codebase of about 500,000 lines of code, from design through deployment, for cooperative banks with 20+ branches.",
  },
  {
    q: "Can he lead technical decisions and mentor engineers?",
    a: "Yes. He was tech lead and team lead for about 10 people at Lands Horizon, made the architecture decisions, and has mentored students and engineers (see the mentorship section).",
  },
  {
    q: "Can his work be verified?",
    a: "Most of his client and company projects are private under NDAs, so what is public here is the product-level detail he is allowed to share, plus his open-source work such as pdf-engine. Employment records are available privately on request.",
  },
  {
    q: "Does he over-engineer?",
    a: "No. He picks the simplest tool that is safe. For example, ledger writes and rollbacks at Lands Horizon stay in one ACID database transaction with no Kafka in the middle, because a broker adds a point of failure that can leave duplicated or partial data. Kafka and CQRS are used where they help, such as streaming changes into ClickHouse for fast reads. For work that must be atomic across services he would use two-phase commit or an orchestrated saga, and only with acknowledgements and idempotency so nothing is duplicated.",
  },
  {
    q: "Are references and proof of employment available?",
    a: "Yes, on request. References from his recent work are available, and a certificate of employment signed by the Lands Horizon chairman can be shared privately because it is confidential.",
  },
  {
    q: 'Is the older GitHub account "zalven" his?',
    a: 'Yes. "zalven" is his earlier GitHub account from his student years (2019). He can no longer sign in because the email it used was deactivated, so its bio ("3rd year computer science student") is out of date. His current account is zalven-official.',
  },
  {
    q: "How can I contact Zalven?",
    a: "Email zalvendayao888@gmail.com, message him on WhatsApp or Viber, or find him on GitHub (github.com/zalven-official). The links are at the top and bottom of this page.",
  },
];

export const stats = [
  {
    value: 2,
    prefix: "₱",
    suffix: "M",
    label: "Funding raised",
    note: "Philippine pesos, from investors",
  },
  {
    value: 100,
    prefix: "~",
    suffix: "K",
    label: "Registered members",
    note: "members on the Lands Horizon platform",
  },
  {
    value: 50,
    suffix: "%",
    label: "Infrastructure cost cut",
    note: "whole architecture, incl. storage, at Lands Horizon",
  },
  { value: 5, suffix: "+", label: "Years building startups", note: "founder since Nov 2020" },
];

export interface Role {
  id: string;
  company: string;
  title: string;
  period: string;
  location?: string;
  /** Employment type, shown next to the dates (only set where confirmed). */
  type?: string;
  current?: boolean;
  summary: string;
  bullets: string[];
}

export const roles: Role[] = [
  {
    id: "tcs",
    type: "Full-time",
    company: "Tata Consultancy Services — 9News Australia",
    title: "Backend Software Engineer (Go)",
    period: "May 2026 – Present",
    location: "Client: Nine Entertainment / 9News",
    current: true,
    summary: "Go backend for digital media, subscriptions and identity.",
    bullets: [
      "Maintain and extend existing Go services (Uber Fx, PostgreSQL) for 9News Australia, following the established codebase and fixing bugs.",
      "Resolve security tickets raised by Snyk across the codebase and its dependencies.",
      "Zuora billing and subscriptions: invoice history and PDF invoice download.",
    ],
  },
  {
    id: "lands",
    type: "Founder",
    company: "Lands Horizon",
    title: "Software Lead Architect, Team Lead & Founder",
    period: "Nov 2020 – May 2026",
    location: "Quezon City, PH",
    summary: "Cooperative digital banking platform, mainly backend.",
    bullets: [
      "Stepped down as tech lead in May 2026 and handed the work over; the company is still running and I have advised the team since.",
      "Led a team of about 10: 3 backend engineers (including me), 3 frontend, 2 marketing, 1 finance/accounting, plus operations and IT.",
      "Personally owned the API, infrastructure as code, system architecture, database design and product design flow. Frontend was handled by the other co-founders. I was admin of the core repositories; the other engineers were maintainers.",
      "Designed and implemented the backend of an enterprise-grade codebase of about 500,000 lines of code.",
      "Used by 5+ cooperative banks across more than 20 branches in the Philippines. Active day-to-day users are about 1% of the registered members, mostly accountants and branch operators. Accounts include deposits, paid-up share capital and loans; loan and emergency-loan accounts are the most active.",
      "Built what cooperatives asked for after talking to them and their clients: water billing, POS, general ledger and financial statements, reports, loans and memberships. Trained our marketing and accounting teams.",
      "Shipped in monthly cycles, with a week of testing, bug bashing and regression checks on old bugs in staging before going live.",
      "Quality practices: Snyk for security, SonarQube for clean code, Prettier and linting, and GitHub Actions CI. Tests cover happy and sad paths, poison pills, chaos and integration chaos, smoke tests, sync and race conditions, and zero or absent values including dangling pointers.",
      "Owned the entire system architecture, the deployment and the API end to end, including the 50% infrastructure cost cut below.",
      "Raised ₱2,000,000 (Philippine pesos) from investors, led by the company's three co-founders and used for team and operations. The platform grew to nearly 100,000 registered cooperative members.",
      "Cut infrastructure cost by at least 50% (from about US$1,000 to US$255–500 a month) while scaling to thousands of transactions. The biggest savings came from file compression, storage and custom services written in Rust, plus cheaper providers, SQL analysis, zero-copy data, Debezium, cursor-based queries, ParadeDB and CQRS.",
      "Kept ledger writes and rollbacks inside a single ACID PostgreSQL transaction and deliberately did not put Kafka in that path: a broker in the middle adds a point of failure, and a dropped connection or a down server could leave duplicated or partial data.",
      "Double-entry ledger: debits and credits must balance or the system rejects the entry, across cash on hand, accounts receivable, deposits and other accounts. Ledgers are never deleted; human mistakes are fixed with reversal entries and failed transactions roll back.",
      "Money movement uses Citus row locking (SELECT ... FOR UPDATE) and idempotent client-to-server requests to prevent duplicates.",
      "Core banking engine in Go (Hertz, Uber Fx) built for strict ACID compliance.",
      "Custom CQRS split between WriteDB and ReadDB, with Debezium and Kafka streaming changes into ClickHouse for faster reads.",
      "Financial modules (ledger, vouchers, loans, interest accrual) on shopspring/decimal plus the numi18n library.",
      "In-house resilience framework: circuit breakers, request coalescing, Valkey idempotency locks, Asynq queues, franz-go Kafka.",
      "OpenTelemetry and the LGTM stack with Pyroscope profiling; PASETO v4, Argon2id and AES-GCM security.",
      "Rust microservices for currency precision, WebSockets and HTML-to-PDF reports; NIHOGALOG multi-mode translation engine.",
    ],
  },
  {
    id: "ai",
    type: "Contract / consultant",
    company: "MultiplAI and GenAI Labs",
    title: "AI Consultant and ML Specialist",
    period: "Dec 2023 – Apr 2025",
    location: "Cebu City and BGC, PH",
    summary: "LLM tooling, agents and RAG pipelines.",
    bullets: [
      "Contributed to MCP (Model Context Protocol) integrations with database servers and internal systems.",
      "Multimodal LLM desktop apps (PDF, image, video, audio) with RAG across OpenAI, LLAMA, Claude and Vertex AI.",
      "LangChain and LangGraph agents, including a browser-driving agent.",
      "FastAPI microservices on Docker and AWS EC2; fine-tuned LLAMA 2 on custom data.",
    ],
  },
  {
    id: "egc",
    type: "Full-time",
    company: "EGC Unreal Technology",
    title: "Backend Software Developer (Mentorship and Startup)",
    period: "Nov 2022 – Dec 2023",
    location: "Pangasinan, PH",
    summary: "Go backend for a multiplayer mobile game.",
    bullets: [
      "Contributed to a mobile game that reached 100,000+ Android downloads during my time there, with about 2,000 daily active users (measured with Grafana and SQL), before I left.",
      "Go backend for real-time multiplayer: client prediction and room servers integrated with Unity, handling player movement and map data.",
      "Tuned NoSQL performance with indexing and sharding for faster queries and better scalability.",
      "RESTful CRUD APIs in Go, microservices, load balancing, and NGINX deployment on in-office servers.",
    ],
  },
  {
    id: "connectos",
    type: "Full-time",
    company: "Connect OS",
    title: "Junior Software Engineer, Front End",
    period: "Jan 2021 – Nov 2022",

    summary: "Reports, i18n and an e-commerce ring builder.",
    bullets: [
      "Built reports for several modules, including payments, visitors and inspectors.",
      "Added internationalization (i18n) for multilingual support and designed a UI/UX job flow that the company estimated at about $700 a day in cash flow.",
      "Developed a live website for choosing and buying rings by size, color and style, with Stripe payments and a mailing system for order fulfillment.",
    ],
  },
  {
    id: "rp",
    type: "Part-time",
    company: "RP INNOTECH",
    title: "Software Developer Engineer",
    period: "Oct 2020 – Nov 2021",

    summary: "CMS/POS with Ruby on Rails and disaster-risk education games.",
    bullets: [
      "Built a CMS with point-of-sale features for delivering goods using Ruby on Rails, SCSS, PUG and PostgreSQL, including deliveries, ingredient importing and database integration.",
      "Created educational games on disaster risk management with React, Node.js, Redux, MongoDB, Unity and SASS, playable on mobile and desktop.",
      "Developed the UI designs and game logic; maintained websites while building project management, research and teamwork skills.",
    ],
  },
];

export const research = [
  { title: "Fake News Detection", text: "Classified Filipino news with XLNet, BERT and ELECTRA." },
  {
    title: "COVID-19 Forecasting",
    text: "Predicted two weeks of case data with time series analysis.",
  },
  { title: "Music Genre Classification", text: "Deep CNNs and transfer learning on spectrograms." },
  {
    title: "Coffee Roast Classification",
    text: "98% accuracy across four roast levels using DCNNs.",
  },
  {
    title: "Cement Strength Prediction",
    text: "Custom LSTM and regression models on material composition.",
  },
];

export const mentorship = [
  "Tutored Python, Java, C++, data structures, algorithms and AI; mentored students from NEU, OLFU, AMA, ISU and University of Makati.",
  "IPOPHIL Bootcamp: IP law covering copyright, patent and trademark.",
  "Guest speaker at New Era University, Isabela State University and Manuel S. Enverga University.",
];

export const education = {
  school: "New Era University",
  degree: "Bachelor of Science in Computer Science (specialization: AI/ML and NLP)",
  period: "Jul 2019 – Apr 2023",
  location: "Quezon City, PH",
};

export const publication =
  "“Little Wonder: A Proposed Bionic Reading Application for English Teachers in Key Stage 2” — Zalven Dayao and Alyssa Pineda, PUP Conference, Bulacan, 2024.";

/** Skills used in the marquee, grouped. */
export const skillGroups = [
  {
    label: "Production core",
    items: [
      "Go",
      "Rust",
      "TypeScript",
      "PostgreSQL",
      "Valkey / Redis",
      "Kafka",
      "Kubernetes",
      "Docker",
    ],
  },
  {
    label: "Familiar",
    items: [
      "Hertz",
      "Uber Fx",
      "Bun ORM",
      "NGINX",
      "Asynq",
      "gRPC",
      "REST",
      "OpenTelemetry",
      "Grafana",
      "Datadog",
      "Unleash",
      "Snyk",
      "PASETO",
      "MinIO / S3",
      "Auth0",
      "SAP Gigya",
      "Zuora",
      "Salesforce CPQ",
    ],
  },
  {
    label: "AI / ML (contract and research)",
    items: [
      "LangChain",
      "LangGraph",
      "RAG",
      "MCP",
      "FastAPI",
      "LLAMA 2",
      "Transformers",
      "DCNN",
      "LSTM",
    ],
  },
];

/* ---------- Graph-only content (not shown on the timeline) ---------- */

export interface Project {
  id: string;
  label: string;
  text: string;
}

export const projects: Project[] = [
  {
    id: "proj-pdf",
    label: "pdf-engine",
    text: "Open-source HTML-to-PDF engine from Lands Horizon. I built the Rust and WebAssembly integration (rendering API, templating, browser client, image and font handling) on top of Fulgur, Blitz, Stylo, Taffy, Parley and Krilla, for browsers and native Node, Electron, Tauri, Docker and the CLI. Real vector text, templates, Markdown, LaTeX math, PDF/A, encryption and ESC/POS receipt printing, with TypeScript types. Built using Multithreading and Web Workers.",
  },
  {
    id: "proj-library",
    label: "Library Booking",
    text: "CMS with advanced book genre search, cleaner code through design patterns, and CRUD for books, borrowers and deliveries, built with MongoDB, Node.js and React, with Vue for managing the library system.",
  },
  {
    id: "proj-snake",
    label: "Snake AI (A*)",
    text: "A custom React hook and a hand-written A* Algorithm for a self-playing snake, performance-tested with Vite and built with React, TypeScript and Tailwind.",
  },
  {
    id: "proj-movie-mobile",
    label: "Movie Booking (mobile)",
    text: "Mobile app with a polished interface, built with React Native and MongoDB.",
  },
  {
    id: "proj-movie",
    label: "Movie Booking (web)",
    text: "CMS built with Next.js and Tailwind: users reserve tickets and pick seats, admins rearrange seating with drag-and-drop, and the large-scale database flow was designed with an ERD.",
  },
  {
    id: "proj-bst",
    label: "BST Viewer",
    text: "Binary search tree viewer built with Java (JavaFX).",
  },
  {
    id: "proj-algo",
    label: "Algorithm Visualizer",
    text: "Visualizes sorting, path-finding and flood-fill algorithms plus a brute-force Sudoku solver using Java Swing; practiced design patterns and Multithreading.",
  },
];

/** Early freelance work (Project Lisa, 2020–2023) that became Lands Horizon. Shown in the graph only. */
export const roleExtras: Record<string, string[]> = {
  lands: [
    "Early years: an e-commerce site with Next.js, Tailwind and MongoDB, focused on usability and scalability.",
    "Deployed machine-learning models for time-series forecasting and analysis with Flask.",
    "CMS with Laravel, Vue and Tailwind on MySQL: secure CRUD, report generation and safe delete/restore.",
    "Translator app with Flutter and Django, using Google Cloud and IBM services for translation and speech-to-text, plus YOLOv5 for object detection.",
    "Finance tracker CMS with Laravel, Vue and Material UI, with E-Charts dashboards and role-based access.",
    "Built Java Spring Boot services for the platform.",
    "Cloud and infrastructure: Google Cloud from the eCoop days through Lands Horizon, plus AWS EC2, context-switching between clouds with Kubernetes and Docker.",
    "Deployed on AWS Elastic Beanstalk and Namecheap.",
  ],
};

/* ---------- Knowledge graph ---------- */

export type GraphType = "me" | "role" | "skill" | "project";

export interface GraphNodeData {
  id: string;
  label: string;
  type: GraphType;
  detail: string;
}

const extraRoles: { id: string; label: string; detail: string }[] = [
  { id: "research", label: "Research", detail: "Undergraduate research & publications, 2019–2023" },
  { id: "mentor", label: "Mentorship", detail: "Technical advisor & speaker, 2019–2025" },
  { id: "edu", label: "New Era University", detail: education.degree },
];

/** skill label → ids it connects to ("me" = core skill, not tied to one role) */
const skillLinks: Record<string, string[]> = {
  Go: ["tcs", "lands", "egc"],
  Rust: ["lands", "proj-pdf"],
  TypeScript: ["me", "proj-snake", "proj-pdf"],
  PostgreSQL: ["tcs", "lands", "rp"],
  Valkey: ["lands"],
  Kafka: ["tcs", "lands"],
  Kubernetes: ["tcs", "lands"],
  Docker: ["tcs", "ai", "lands", "proj-pdf"],
  Auth0: ["tcs"],
  "SAP Gigya": ["tcs"],
  Zuora: ["tcs"],
  "Salesforce CPQ": ["tcs"],
  Unleash: ["tcs"],
  Snyk: ["tcs"],
  Datadog: ["tcs"],
  Grafana: ["tcs", "lands"],
  OpenTelemetry: ["lands"],
  Asynq: ["lands"],
  PASETO: ["lands"],
  CQRS: ["lands"],
  "Uber Fx": ["tcs", "lands"],
  Python: ["ai", "mentor", "research", "lands"],
  React: ["connectos", "rp", "proj-library", "proj-snake"],
  Stripe: ["connectos"],
  i18n: ["connectos"],
  "Ruby on Rails": ["rp"],
  "Node.js": ["rp", "proj-library"],
  MongoDB: ["rp", "egc", "lands", "proj-library", "proj-movie-mobile"],
  Unity: ["rp", "egc"],
  NGINX: ["egc"],
  "Next.js": ["lands", "proj-movie"],
  Tailwind: ["lands", "proj-snake", "proj-movie"],
  Flask: ["lands"],
  Laravel: ["lands"],
  Vue: ["lands", "proj-library"],
  MySQL: ["lands"],
  Flutter: ["lands"],
  Django: ["lands"],
  YOLOv5: ["lands"],
  "Google Cloud": ["lands"],
  "AWS EC2": ["lands", "ai"],
  "Material UI": ["lands"],
  "E-Charts": ["lands"],
  "AWS Elastic Beanstalk": ["lands"],
  Vite: ["proj-snake"],
  "A* Algorithm": ["proj-snake"],
  "React Native": ["proj-movie-mobile"],
  ERD: ["proj-movie"],
  Java: ["lands", "proj-bst", "proj-algo"],
  "Spring Boot": ["lands"],
  Microservices: ["lands", "egc"],
  "Java Swing": ["proj-algo"],
  Multithreading: ["proj-algo", "proj-pdf"],
  "Web Workers": ["proj-pdf"],
  WebAssembly: ["proj-pdf"],
  "ESC/POS": ["proj-pdf"],
  "Design Patterns": ["proj-library", "proj-algo"],
  Redux: ["rp"],
  SASS: ["rp"],
  Bootstrap: ["rp"],
  PUG: ["rp"],
  LangChain: ["ai"],
  LangGraph: ["ai"],
  RAG: ["ai"],
  MCP: ["ai"],
  FastAPI: ["ai"],
  "LLAMA 2": ["ai"],
  BERT: ["research"],
  DCNN: ["research"],
  LSTM: ["research"],
  Algorithms: ["mentor", "edu"],
  NLP: ["edu", "research"],
};

export const graphNodes: GraphNodeData[] = [
  {
    id: "me",
    label: "Zalven",
    type: "me",
    detail: "Backend engineer · Go · Rust · distributed systems",
  },
  ...roles.map((r) => ({
    id: r.id,
    label: r.id === "tcs" ? "TCS · 9News" : r.company,
    type: "role" as const,
    detail: `${r.title} · ${r.period}`,
  })),
  ...extraRoles.map((r) => ({ ...r, type: "role" as const })),
  ...projects.map((p) => ({
    id: p.id,
    label: p.label,
    type: "project" as const,
    detail: "Personal project",
  })),
  ...Object.keys(skillLinks).map((label) => ({
    id: `s:${label}`,
    label,
    type: "skill" as const,
    detail: "",
  })),
];

export const graphLinks: [string, string][] = [
  ["proj-pdf", "lands"], // built under the Lands Horizon org
  ...[...roles.map((r) => r.id), ...extraRoles.map((r) => r.id), ...projects.map((p) => p.id)].map(
    (id): [string, string] => ["me", id],
  ),
  ...Object.entries(skillLinks).flatMap(([label, ids]) =>
    ids.map((id): [string, string] => [`s:${label}`, id]),
  ),
];

/** One line of "what I actually did with it", shown first in a skill's graph popup. */
export const skillNotes: Record<string, string> = {
  Go: "Main backend language: the core banking engine at Lands Horizon (Hertz + Uber Fx), real-time game servers at EGC, and Go services at 9News.",
  Rust: "Internal libraries for strict currency precision, WebSocket processing and fast financial report generation at Lands Horizon, and the layout engine inside pdf-engine.",
  TypeScript:
    "Typed front-end and tooling work: the Snake AI project and the typed browser and Node packages of pdf-engine.",
  PostgreSQL:
    "System-of-record database for banking at Lands Horizon (ACID, read/write split through CQRS; the write database scales through Citus sharding by branch id behind PgBouncer), plus 9News services and the RP INNOTECH CMS.",
  Valkey:
    "Distributed idempotency keys, rate limiting and transaction locks for the banking platform at Lands Horizon (an earlier version ran on a Redis Sentinel cluster).",
  Kafka:
    "Event streaming at Lands Horizon (Debezium into ClickHouse for fast reads, multi-topic replication, schema governance, idempotent processing with franz-go), deliberately kept out of ledger writes and rollbacks, plus part of the 9News service stack.",
  Kubernetes:
    "Part of the production stack at 9News and the cloud and infrastructure context-switching at Lands Horizon.",
  Docker:
    "Packages services everywhere: Lands Horizon, FastAPI microservices on EC2 at MultiplAI, 9News workloads, and the published pdf-engine server image.",
  Auth0: "Authentication provider in the 9News stack, where I work alongside it.",
  "SAP Gigya": "Customer identity platform in the 9News stack, where I work alongside it.",
  Zuora: "Billing at 9News: I work on invoice history and PDF invoice download.",
  "Salesforce CPQ": "Part of the 9News billing stack, where I work alongside it.",
  Unleash: "Feature flags used for progressive rollouts in the 9News stack.",
  Snyk: "Resolving the security tickets Snyk raises across codebases and dependencies at 9News.",
  Datadog: "Part of the production monitoring stack at 9News.",
  Grafana:
    "Dashboards and alerting: a core part of the LGTM stack at Lands Horizon and production monitoring at 9News.",
  OpenTelemetry:
    "Traces, metrics and logs flowing into the LGTM stack (Loki, Grafana, Tempo, Mimir) at Lands Horizon for SLO-driven alerting and fast root-cause analysis, with continuous profiling through Pyroscope.",
  Asynq: "Background jobs, scheduled cron tasks and dead-letter queues in Go at Lands Horizon.",
  PASETO:
    "Token format for Lands Horizon's in-house authentication, alongside Argon2id password hashing, AES-GCM encrypted sessions and multi-device revocation.",
  CQRS: "Commands go to the write database and reads to a separate read database, keeping heavy financial reporting off the transaction path at Lands Horizon; built with Debezium and Kafka streaming changes into ClickHouse for fast reads.",
  "Uber Fx": "Dependency injection and module wiring for Go services at Lands Horizon and 9News.",
  Python:
    "AI and ML language: LLM services at MultiplAI, the research models, Flask forecasting and the Django translator in the early Lands Horizon years, and what I teach while mentoring.",
  React:
    "Front-end library across Connect OS web work, RP INNOTECH games, the Library Booking System and Snake AI.",
  Stripe:
    "Payments at Connect OS: secure checkout for the ring store and a simple subscription payment portal.",
  i18n: "Added multilingual support to Connect OS's translators and translation-certification project.",
  "Ruby on Rails":
    "Backend of the CMS with point-of-sale features for delivering goods at RP INNOTECH (deliveries, ingredient importing).",
  "Node.js": "Backend for RP INNOTECH's disaster-risk games and the Library Booking System.",
  MongoDB:
    "Document database for RP games, the Library and Movie Booking projects, and the early Lands Horizon e-commerce site; tuned with indexing and sharding for EGC's NoSQL workloads.",
  Unity:
    "Game engine for RP INNOTECH's educational games (integrated with React) and the multiplayer mobile game at EGC, where the Go servers handled client prediction and room servers.",
  NGINX: "Load balancing and deployment on custom in-office servers at EGC.",
  "Next.js": "Early Lands Horizon e-commerce site and the Online Movie Booking System.",
  Tailwind: "Styling for the Lands Horizon CMS and e-commerce work, Snake AI and Movie Booking.",
  Flask:
    "Served the machine-learning time-series forecasting models in the early Lands Horizon years.",
  Laravel:
    "Backend of the Lands Horizon CMS (safe delete/restore, reports) and the finance tracker.",
  Vue: "Front end of the Lands Horizon CMS and finance tracker, and the management side of the Library Booking System.",
  MySQL: "Database behind the Laravel + Vue CMS at Lands Horizon.",
  Flutter: "Mobile client of the translator app.",
  Django: "Backend of the translator app, tied to Google Cloud and IBM language services.",
  YOLOv5: "Deep-learning object detection used to improve the translator's accuracy.",
  "Google Cloud":
    "Used from the eCoop days through the Lands Horizon project, including the translator's language and speech services.",
  "AWS EC2":
    "Hosting for Lands Horizon, and the FastAPI and Docker microservices I deployed at MultiplAI.",
  "Material UI": "Interface components for the finance tracker CMS.",
  "E-Charts":
    "Charts and dashboards in the finance tracker, with role-based access to what each user sees.",
  "AWS Elastic Beanstalk": "Deploy target for early web apps, alongside Namecheap hosting.",
  Vite: "Build tool for Snake AI, also used to performance-test it.",
  "A* Algorithm":
    "My own implementation of A* path-finding that drives the Snake AI, wrapped in a custom React hook.",
  "React Native": "Mobile client for the Online Movie Booking System.",
  ERD: "Entity-relationship design for the large-scale database flow of the Online Movie Booking System.",
  Java: "Spring Boot services for Lands Horizon, plus my algorithm and data-structure projects (BST Viewer, Algorithm Visualizer) and tutoring.",
  "Spring Boot": "Java Spring Boot services built for Lands Horizon.",
  Microservices:
    "Service-oriented backends: Java Spring Boot services at Lands Horizon, and microservices with load balancing behind NGINX at EGC.",
  "Java Swing": "Desktop interface of the Algorithm Visualizer.",
  Multithreading: "Concurrency in the Algorithm Visualizer, and threads and workers in pdf-engine.",
  "Design Patterns":
    "Used to keep the Library Booking System's code clean and to structure the Algorithm Visualizer.",
  Redux: "State management in RP INNOTECH's educational games.",
  SASS: "Styling for RP INNOTECH's games.",
  Bootstrap: "Styled the RP INNOTECH CMS together with PUG templates.",
  PUG: "HTML templates for the RP INNOTECH CMS.",
  LangChain: "Built intelligent agents and dynamic workflows with function calling at MultiplAI.",
  LangGraph: "Stateful agent workflows, including a custom browser-driving agent, at MultiplAI.",
  RAG: "Retrieval-augmented pipelines over PDFs, images, video and audio, wired to OpenAI, LLAMA, Claude and Vertex AI at MultiplAI.",
  MCP: "Model Context Protocol servers connecting AI tools to databases and internal systems for knowledge retrieval and actions at MultiplAI.",
  FastAPI: "Python microservices for AI features at MultiplAI, deployed with Docker on AWS EC2.",
  "LLAMA 2": "Fine-tuned on custom data at MultiplAI.",
  BERT: "Compared XLNet, BERT and ELECTRA transformers to classify Filipino (Tagalog) fake news.",
  DCNN: "Deep CNNs with transfer learning for music genre classification on spectrograms and coffee roast classification (98% accuracy).",
  LSTM: "Custom LSTM, with regression baselines, to predict concrete strength from material composition.",
  Algorithms: "Taught data structures and algorithms to students, and built visualizers for them.",
  NLP: "My degree specialization at New Era University, applied in the Filipino fake news research.",
  "Web Workers": "Parallel rendering work in pdf-engine's browser build.",
  WebAssembly:
    "Compiles pdf-engine's Rust layout engine so it runs inside the page with no server.",
  "ESC/POS": "Receipt-printer language pdf-engine sends to thermal printers (labels use ZPL).",
};

/* ---------- Context shown for a selected graph node ---------- */

export interface NodeContext {
  title: string;
  subtitle?: string;
  bullets: string[];
  related: string[];
}

const labelOf = (id: string) => graphNodes.find((n) => n.id === id)?.label ?? id;

const neighbours = (id: string) =>
  graphLinks.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []));

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function describeNode(id: string): NodeContext | null {
  const node = graphNodes.find((n) => n.id === id);
  if (!node) return null;
  const related = neighbours(id).map(labelOf);

  if (id === "me") {
    return {
      title: profile.name,
      subtitle: node.detail,
      bullets: [profile.bio],
      related,
    };
  }

  const role = roles.find((r) => r.id === id);
  if (role) {
    return {
      title: role.company,
      subtitle: `${role.title} · ${role.period}`,
      bullets: [...role.bullets, ...(roleExtras[id] ?? [])],
      related,
    };
  }
  const project = projects.find((p) => p.id === id);
  if (project) {
    return { title: project.label, subtitle: "Personal project", bullets: [project.text], related };
  }
  if (id === "research") {
    return {
      title: "Research",
      subtitle: node.detail,
      bullets: research.map((r) => `${r.title}: ${r.text}`),
      related,
    };
  }
  if (id === "mentor") {
    return { title: "Mentorship", subtitle: node.detail, bullets: mentorship, related };
  }
  if (id === "edu") {
    return {
      title: education.school,
      subtitle: `${education.degree} · ${education.period}`,
      bullets: [publication],
      related,
    };
  }

  // skill: show the experience bullets that mention it
  const label = node.label;
  const re = new RegExp(`\\b${escapeRe(label)}\\b`, "i");
  const usedIn = neighbours(id);
  const bullets = [
    ...roles
      .filter((r) => usedIn.includes(r.id))
      .flatMap((r) =>
        [...r.bullets, ...(roleExtras[r.id] ?? [])]
          .filter((b) => re.test(b))
          .map((b) => `${r.company.split(" — ")[0]}: ${b}`),
      ),
    ...projects
      .filter((pr) => usedIn.includes(pr.id) && re.test(pr.text))
      .map((pr) => `${pr.label}: ${pr.text}`),
    ...(usedIn.includes("research")
      ? research.filter((r) => re.test(`${r.title} ${r.text}`)).map((r) => `${r.title}: ${r.text}`)
      : []),
  ];
  const note = skillNotes[label];
  const all = [...(note ? [note] : []), ...bullets];
  return {
    title: label,
    subtitle: related.length ? `Used in ${related.join(", ")}` : "Core skill",
    bullets: all.length ? all : [`Used across ${related.join(", ") || "my work"}.`],
    related,
  };
}

export interface Work {
  name: string;
  url: string;
  lang: string;
  text: string;
}

/** Public repositories, described using each repo's own description. */
export const selectedWork: Work[] = [
  {
    name: "pdf-engine",
    url: "https://github.com/Lands-Horizon-Corp/pdf-engine",
    lang: "Rust · WebAssembly",
    text: "HTML to PDF in the browser and Node.js: Rust + WebAssembly, no server, no Chromium, built on Fulgur. 928 npm downloads in the last month and 4,021 Docker pulls (Dec 2026); powers the résumé download on this site.",
  },
  {
    name: "circuit-breaker",
    url: "https://github.com/zalven-official/circuit-breaker",
    lang: "TypeScript",
    text: "An animated playground that shows how a circuit breaker works. I use the pattern in my API gateways.",
  },
  {
    name: "rate-limiter",
    url: "https://github.com/zalven-official/rate-limiter",
    lang: "TypeScript",
    text: "An animated playground comparing how each rate-limiting algorithm behaves. I use them in my API gateways.",
  },
  {
    name: "clarion-go",
    url: "https://github.com/Lands-Horizon-Corp/clarion-go",
    lang: "Go",
    text: "A Go library and CLI for reading legacy Clarion (.DAT) databases.",
  },
  {
    name: "malstring",
    url: "https://github.com/Lands-Horizon-Corp/malstring",
    lang: "Go",
    text: "Lightweight library that detects malicious or unsafe strings such as SQL injection, XSS and path traversal.",
  },
  {
    name: "numi18n",
    url: "https://github.com/Lands-Horizon-Corp/numi18n",
    lang: "Go",
    text: "Converts numerical values, including decimals, into written words, with currency formatting.",
  },
  {
    name: "golang-filtering",
    url: "https://github.com/Lands-Horizon-Corp/golang-filtering",
    lang: "Go",
    text: "Secure and efficient data filtering with sanitization and hybrid DB/memory support.",
  },
];

export const roleOverlapNote =
  "I started Lands Horizon in Nov 2020 while studying and working at other companies (part-time at RP INNOTECH, then Connect OS), so its dates overlap with those roles. The outside work was allowed and disclosed to my employers.";
