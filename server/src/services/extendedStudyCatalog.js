const https = require('https');
const { STUDY_MATERIAL_CATALOG } = require('./studyMaterialCatalog');
const { generateWithGemini } = require('./geminiClient');

const ytSearch = (query) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

const gfgSearch = (query) =>
  `https://www.geeksforgeeks.org/search/?gq=${encodeURIComponent(query)}`;

const mdnSearch = (query) =>
  `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(query)}`;

const devDocsSearch = (query) =>
  `https://devdocs.io/#q=${encodeURIComponent(query)}`;

const EXTENDED_STUDY_CATALOG = [
  {
    skill: 'Node.js & Express.js',
    category: 'Backend & APIs',
    studyStrategy:
      'Learn Event Loop, Non-Blocking I/O, Streams/Buffers, Express middleware chains, REST routing, JWT auth, and centralized error handling.',
    milestoneTarget: '12–15 hours study + 1 REST API with JWT Auth & CRUD',
    quickNotes:
      'Node.js runs single-threaded event-driven JavaScript via libuv. Use async/await with try/catch or next(err) in Express. Always hash passwords with bcrypt, verify JWT in protect middleware, validate inputs, and keep secrets in .env.',
    resources: [
      { title: 'Piyush Garg — Complete Node.js & Express Course (YouTube)', url: 'https://www.youtube.com/playlist?list=PLinedj3B30sDby4Al-i13hQJGQoRQDfPo', platform: 'YouTube', resourceType: 'YouTube Playlist', isFree: true },
      { title: 'Chai aur Code — Backend in Hindi (YouTube)', url: 'https://www.youtube.com/playlist?list=PLu71SKxNbfoBGh_8p_NS-ZAh6v7HhYqHW', platform: 'YouTube', resourceType: 'YouTube Playlist', isFree: true },
      { title: 'Express.js Official Routing & Middleware Guide', url: 'https://expressjs.com/en/guide/routing.html', platform: 'Express Docs', resourceType: 'Documentation', isFree: true },
      { title: 'Node.js Official Documentation', url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs', platform: 'Node.js Docs', resourceType: 'Documentation', isFree: true },
    ],
    topics: [
      {
        topic: 'Node Event Loop & Non-Blocking I/O',
        summary: 'Understand timers, pending callbacks, poll, check (setImmediate), and process.nextTick/microtasks.',
        youtubeTitle: 'Node.js Event Loop Deep Dive (YouTube)',
        youtubeUrl: ytSearch('Node js event loop libuv explained'),
        docUrl: 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick',
      },
      {
        topic: 'Express Middleware & Error Handling',
        summary: 'Chain auth, rate-limit, CORS, validation, and 4-argument (err, req, res, next) centralized error handlers.',
        youtubeTitle: 'Express Middleware & Error Handling (YouTube)',
        youtubeUrl: ytSearch('Express js middleware and error handling tutorial'),
        docUrl: 'https://expressjs.com/en/guide/using-middleware.html',
      },
      {
        topic: 'JWT Authentication & Bcrypt Security',
        summary: 'Hash passwords with salt rounds, issue signed JWTs on login/OTP verify, and guard private API routes.',
        youtubeTitle: 'JWT Auth Node Express Bcrypt Tutorial (YouTube)',
        youtubeUrl: ytSearch('JWT authentication Node Express MongoDB tutorial'),
        docUrl: 'https://jwt.io/introduction',
      },
      {
        topic: 'File Uploads (Multer) & REST Best Practices',
        summary: 'Handle multipart uploads safely with file size limits, MIME checks, status codes (200/201/400/401/403/404), and pagination.',
        youtubeTitle: 'Multer File Upload & REST API Design (YouTube)',
        youtubeUrl: ytSearch('Multer file upload Express REST API best practices'),
        docUrl: 'https://expressjs.com/en/resources/middleware/multer.html',
      },
    ],
  },
  {
    skill: 'MongoDB & Mongoose',
    category: 'Databases',
    studyStrategy:
      'Practice BSON documents, schema validation, ObjectId populate vs embedding, indexes, and MongoDB Aggregation Pipeline ($match, $group, $lookup).',
    milestoneTarget: '10 hours study + design 6+ relational Mongoose schemas',
    quickNotes:
      'Embed subdocuments when data is bounded and read together; reference ObjectIds (populate) when collections grow independently. Add compound indexes on frequently queried filter fields and use lean() for fast read queries.',
    resources: [
      { title: 'CodeWithHarry / Chai aur Code — MongoDB Aggregation (YouTube)', url: ytSearch('MongoDB Mongoose complete tutorial aggregation pipeline'), platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: 'MongoDB University Free Courses', url: 'https://learn.mongodb.com/', platform: 'MongoDB University', resourceType: 'Course', isFree: true },
      { title: 'Mongoose Official Schema & Populate Docs', url: 'https://mongoosejs.com/docs/guide.html', platform: 'Mongoose Docs', resourceType: 'Documentation', isFree: true },
    ],
    topics: [
      {
        topic: 'Schema Design: Embedding vs Referencing',
        summary: 'Choose embedded arrays for 1-to-few tight coupling and ObjectId refs for 1-to-many or many-to-many entities.',
        youtubeTitle: 'MongoDB Schema Design Patterns (YouTube)',
        youtubeUrl: ytSearch('MongoDB schema design embedding vs referencing'),
        docUrl: 'https://www.mongodb.com/docs/manual/data-modeling/',
      },
      {
        topic: 'Aggregation Pipeline ($match, $group, $project)',
        summary: 'Compute analytics, averages, cohort counts, and joins ($lookup) directly in MongoDB without pulling raw rows.',
        youtubeTitle: 'MongoDB Aggregation Pipeline Full Tutorial (YouTube)',
        youtubeUrl: ytSearch('MongoDB aggregation pipeline tutorial match group lookup'),
        docUrl: 'https://www.mongodb.com/docs/manual/core/aggregation-pipeline/',
      },
      {
        topic: 'Indexing & TTL Collections',
        summary: 'Speed up lookups with single/compound indexes and expire temporary OTP/session docs via expireAfterSeconds.',
        youtubeTitle: 'MongoDB Indexes & Query Optimization (YouTube)',
        youtubeUrl: ytSearch('MongoDB indexing and TTL index explain plan'),
        docUrl: 'https://www.mongodb.com/docs/manual/indexes/',
      },
      {
        topic: 'Mongoose Middleware & Validation',
        summary: 'Use pre-save hooks for password hashing, custom validators, unique constraints, and timestamps.',
        youtubeTitle: 'Mongoose Validation & Pre Hooks Tutorial (YouTube)',
        youtubeUrl: ytSearch('Mongoose schema validation pre save hooks tutorial'),
        docUrl: 'https://mongoosejs.com/docs/validation.html',
      },
    ],
  },
  {
    skill: 'TypeScript',
    category: 'Frontend',
    studyStrategy:
      'Learn static types, interfaces vs type aliases, union/intersection types, generics (<T>), utility types (Partial, Pick, Omit), and typing React props/hooks.',
    milestoneTarget: '8–10 hours study + convert 1 React/Node project to TypeScript',
    quickNotes:
      'Prefer `unknown` over `any` when type is uncertain and narrow it with type guards. Use `interface` for extendable object shapes and `type` for unions/tuples. Generics keep API wrappers reusable with full autocomplete.',
    resources: [
      { title: 'Hitesh Choudhary — Complete TypeScript Course (YouTube)', url: ytSearch('Hitesh Choudhary TypeScript complete tutorial'), platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: 'Matt Pocock — Total TypeScript Beginners (YouTube)', url: 'https://www.youtube.com/@mattpocockuk', platform: 'YouTube', resourceType: 'YouTube Channel', isFree: true },
      { title: 'TypeScript Official Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', platform: 'TypeScript Docs', resourceType: 'Documentation', isFree: true },
    ],
    topics: [
      {
        topic: 'Interfaces, Unions & Type Narrowing',
        summary: 'Model API responses safely using discriminated unions, typeof/in guards, and strict null checks.',
        youtubeTitle: 'TypeScript Interfaces vs Types & Narrowing (YouTube)',
        youtubeUrl: ytSearch('TypeScript interface vs type and discriminated unions'),
        docUrl: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html',
      },
      {
        topic: 'Generics & Utility Types',
        summary: 'Write reusable typed functions/components with <T>, Partial<T>, Pick<T, K>, Omit<T, K>, and Record<K, V>.',
        youtubeTitle: 'TypeScript Generics & Utility Types (YouTube)',
        youtubeUrl: ytSearch('TypeScript generics and utility types tutorial'),
        docUrl: 'https://www.typescriptlang.org/docs/handbook/utility-types.html',
      },
      {
        topic: 'TypeScript with React & Express',
        summary: 'Type useState, useRef, event handlers, and strongly typed Express Request/Response payloads.',
        youtubeTitle: 'React TypeScript Crash Course (YouTube)',
        youtubeUrl: ytSearch('React TypeScript crash course props hooks events'),
        docUrl: 'https://react.dev/learn/typescript',
      },
    ],
  },
  {
    skill: 'Next.js',
    category: 'Frontend',
    studyStrategy:
      'Focus on App Router, Server vs Client Components, SSR/SSG/ISR rendering strategies, Server Actions, Route Handlers, and Image/Font optimization.',
    milestoneTarget: '10–12 hours study + deploy 1 SSR/App Router web app',
    quickNotes:
      'Components in Next.js App Router are Server Components by default; add "use client" only when using hooks, browser APIs, or event listeners. Use fetch caching & revalidate for ISR and dynamic routes for SEO.',
    resources: [
      { title: 'Next.js App Router Complete Course (YouTube)', url: ytSearch('Next.js 14 15 App Router full course tutorial'), platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: 'Next.js Official Learn Interactive Curriculum', url: 'https://nextjs.org/learn', platform: 'Next.js Docs', resourceType: 'Course', isFree: true },
    ],
    topics: [
      {
        topic: 'App Router & Nested Layouts',
        summary: 'Structure routes via app/ folders with page.jsx, layout.jsx, loading.jsx, and error.jsx boundaries.',
        youtubeTitle: 'Next.js App Router Layouts Explained (YouTube)',
        youtubeUrl: ytSearch('Next.js App Router layouts loading error boundaries'),
        docUrl: 'https://nextjs.org/docs/app/building-your-application/routing',
      },
      {
        topic: 'Server Components vs Client Components',
        summary: 'Keep DB/API fetching & heavy deps on the server; isolate interactive UI state cleanly in Client Components.',
        youtubeTitle: 'React Server Components vs Client Components (YouTube)',
        youtubeUrl: ytSearch('Next.js server components vs client components explained'),
        docUrl: 'https://nextjs.org/docs/app/building-your-application/rendering/server-components',
      },
      {
        topic: 'SSR, SSG, ISR & SEO Metadata',
        summary: 'Compare static build generation, per-request server rendering, and incremental revalidation.',
        youtubeTitle: 'SSR vs SSG vs ISR in Next.js (YouTube)',
        youtubeUrl: ytSearch('Next.js SSR SSG ISR caching metadata tutorial'),
        docUrl: 'https://nextjs.org/docs/app/building-your-application/data-fetching',
      },
    ],
  },
  {
    skill: 'Spring Boot & Microservices',
    category: 'Backend & APIs',
    studyStrategy:
      'Master IoC / Dependency Injection, @RestController, Spring Data JPA/Hibernate, Bean Validation, Spring Security (JWT), and Microservice communication (Feign / Gateway).',
    milestoneTarget: '14–16 hours study + build 1 Spring Boot JPA REST Service',
    quickNotes:
      'Spring Boot auto-configures Tomcat and beans via @SpringBootApplication. Use constructor injection over field @Autowired, DTOs instead of exposing JPA @Entity directly, and @ControllerAdvice for global exception handling.',
    resources: [
      { title: 'Engineering Digest / Telusko — Spring Boot Full Course (YouTube)', url: ytSearch('Spring Boot complete course REST API JPA security'), platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: 'Spring Official Guides', url: 'https://spring.io/guides', platform: 'Spring.io', resourceType: 'Documentation', isFree: true },
    ],
    topics: [
      {
        topic: 'IoC Container & Dependency Injection',
        summary: 'Understand @Component, @Service, @Repository, @Bean lifecycle, and constructor-based DI.',
        youtubeTitle: 'Spring Boot IoC & Dependency Injection (YouTube)',
        youtubeUrl: ytSearch('Spring IoC and Dependency Injection explained'),
        docUrl: 'https://docs.spring.io/spring-framework/reference/core/beans.html',
      },
      {
        topic: 'Spring Data JPA & Hibernate Relationships',
        summary: 'Map @OneToMany, @ManyToOne, JpaRepository derived queries, pagination, and N+1 prevention.',
        youtubeTitle: 'Spring Data JPA Hibernate Tutorial (YouTube)',
        youtubeUrl: ytSearch('Spring Data JPA Hibernate tutorial OneToMany'),
        docUrl: 'https://spring.io/guides/gs/accessing-data-jpa',
      },
      {
        topic: 'Spring Security & Microservices Architecture',
        summary: 'Implement stateless JWT filters, API Gateway, Eureka Service Discovery, and Circuit Breakers (Resilience4j).',
        youtubeTitle: 'Spring Boot Microservices & JWT Security (YouTube)',
        youtubeUrl: ytSearch('Spring Boot microservices architecture tutorial'),
        docUrl: 'https://spring.io/microservices',
      },
    ],
  },
  {
    skill: 'Git, GitHub & Version Control',
    category: 'DevOps & Cloud',
    studyStrategy:
      'Practice branching, merging vs rebasing, resolving merge conflicts, pull requests, .gitignore hygiene, and conventional commits.',
    milestoneTarget: '4–5 hours study + collaborate on feature branches & PRs',
    quickNotes:
      'Never commit node_modules or .env files. Use feature branches (`git checkout -b feat/...`), `git fetch` + `git pull --rebase` to keep history clean, and `git stash` before switching branches with uncommitted work.',
    resources: [
      { title: 'Kunal Kushwaha — Complete Git & GitHub Tutorial (YouTube)', url: 'https://www.youtube.com/watch?v=apGV9Kg7ics', platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: 'Learn Git Branching Interactive Sandbox', url: 'https://learngitbranching.js.org/', platform: 'LearnGitBranching', resourceType: 'Practice', isFree: true },
      { title: 'Pro Git Free Official Book', url: 'https://git-scm.com/book/en/v2', platform: 'Git SCM', resourceType: 'Documentation', isFree: true },
    ],
    topics: [
      {
        topic: 'Branching, Merging & Rebasing',
        summary: 'Create isolated feature branches, resolve conflicts cleanly, and understand fast-forward vs 3-way merge vs rebase.',
        youtubeTitle: 'Git Merge vs Rebase Explained Visually (YouTube)',
        youtubeUrl: ytSearch('Git branching merge vs rebase conflict resolution'),
        docUrl: 'https://git-scm.com/book/en/v2/Git-Branching-Rebasing',
      },
      {
        topic: 'Reset, Revert & Stash Recovery',
        summary: 'Undo local commits safely with --soft/--hard reset, revert shared history without rewriting, and stash temporary edits.',
        youtubeTitle: 'Git Reset vs Revert vs Stash (YouTube)',
        youtubeUrl: ytSearch('Git reset vs revert vs stash explained'),
        docUrl: 'https://git-scm.com/docs/git-reset',
      },
      {
        topic: 'Pull Requests & Open Source Workflow',
        summary: 'Fork repositories, sync upstream remotes, open clean PRs, and conduct effective code reviews.',
        youtubeTitle: 'GitHub Pull Request & Open Source Guide (YouTube)',
        youtubeUrl: ytSearch('GitHub pull request fork upstream workflow'),
        docUrl: 'https://docs.github.com/en/pull-requests',
      },
    ],
  },
  {
    skill: 'Docker & DevOps CI/CD',
    category: 'DevOps & Cloud',
    studyStrategy:
      'Learn Images vs Containers, multi-stage Dockerfiles, Docker Compose for full-stack + DB, GitHub Actions CI/CD pipelines, and reverse proxies (Nginx).',
    milestoneTarget: '8–10 hours study + containerize a React + Node + Mongo app',
    quickNotes:
      'Keep Docker images slim using `node:20-alpine` and `.dockerignore`. Order Dockerfile instructions from least frequently changing (`package.json` + `npm ci`) to most (`COPY . .`) to maximize layer caching.',
    resources: [
      { title: 'Piyush Garg — Docker Complete Course (YouTube)', url: ytSearch('Piyush Garg Docker tutorial complete course'), platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: 'TechWorld with Nana — Docker & CI/CD (YouTube)', url: 'https://www.youtube.com/watch?v=3c-iBn73dDE', platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: 'Docker Official Getting Started Guide', url: 'https://docs.docker.com/get-started/', platform: 'Docker Docs', resourceType: 'Documentation', isFree: true },
    ],
    topics: [
      {
        topic: 'Dockerfile, Layers & Multi-Stage Builds',
        summary: 'Build minimal production images by separating build dependencies from runtime containers.',
        youtubeTitle: 'Dockerfile Multi-Stage Builds Tutorial (YouTube)',
        youtubeUrl: ytSearch('Dockerfile layers multi stage build tutorial'),
        docUrl: 'https://docs.docker.com/build/building/multi-stage/',
      },
      {
        topic: 'Docker Compose & Networking Volumes',
        summary: 'Orchestrate Frontend, Backend, Python ML, and MongoDB containers together with persistent volumes.',
        youtubeTitle: 'Docker Compose Full Stack Tutorial (YouTube)',
        youtubeUrl: ytSearch('Docker Compose MERN stack volumes networking'),
        docUrl: 'https://docs.docker.com/compose/',
      },
      {
        topic: 'GitHub Actions CI/CD Pipelines',
        summary: 'Automate lint, build, test suites, and cloud deployments on every push or pull request.',
        youtubeTitle: 'GitHub Actions CI CD Tutorial (YouTube)',
        youtubeUrl: ytSearch('GitHub Actions CI CD pipeline tutorial'),
        docUrl: 'https://docs.github.com/en/actions',
      },
    ],
  },
  {
    skill: 'Machine Learning & AI',
    category: 'AI & Data',
    studyStrategy:
      'Build intuition in linear/logistic regression, decision trees, Random Forests, K-Means clustering, train-test split, cross-validation, and precision/recall/F1.',
    milestoneTarget: '15–20 hours study + 2 end-to-end scikit-learn notebooks',
    quickNotes:
      'Always split data into train/test BEFORE fitting scalers (`StandardScaler`) to avoid data leakage. Use RMSE/R² for regression and Precision/Recall/F1/ROC-AUC for imbalanced classification instead of raw accuracy alone.',
    resources: [
      { title: 'CampusX — 100 Days of Machine Learning (YouTube Playlist)', url: 'https://www.youtube.com/playlist?list=PLKnIA16_Rmvbr7zKYQuBfsVkjoLcJgxHH', platform: 'YouTube (CampusX)', resourceType: 'YouTube Playlist', isFree: true },
      { title: 'Krish Naik — Complete Machine Learning (YouTube)', url: 'https://www.youtube.com/@krishnaik06', platform: 'YouTube (Krish Naik)', resourceType: 'YouTube Channel', isFree: true },
      { title: 'Scikit-learn Official User Guide', url: 'https://scikit-learn.org/stable/user_guide.html', platform: 'scikit-learn', resourceType: 'Documentation', isFree: true },
      { title: 'Kaggle Free Micro-Courses', url: 'https://www.kaggle.com/learn', platform: 'Kaggle Learn', resourceType: 'Practice', isFree: true },
    ],
    topics: [
      {
        topic: 'Supervised Learning: Regression & Classification',
        summary: 'Compare Linear/OLS Regression, Logistic Regression, Decision Trees, and Random Forest ensembles.',
        youtubeTitle: 'Linear Regression & Random Forest Explained (YouTube)',
        youtubeUrl: ytSearch('CampusX linear regression random forest explained'),
        docUrl: 'https://scikit-learn.org/stable/supervised_learning.html',
      },
      {
        topic: 'Bias-Variance Tradeoff & Model Evaluation',
        summary: 'Prevent overfitting/underfitting with regularization (L1/L2), K-Fold CV, confusion matrix, and R²/F1 metrics.',
        youtubeTitle: 'Bias Variance Tradeoff Precision Recall F1 (YouTube)',
        youtubeUrl: ytSearch('Bias variance tradeoff confusion matrix precision recall F1'),
        docUrl: 'https://scikit-learn.org/stable/modules/model_evaluation.html',
      },
      {
        topic: 'Unsupervised Clustering & Dimensionality Reduction',
        summary: 'Segment cohorts via K-Means (Elbow method) and compress high-dimensional features with PCA.',
        youtubeTitle: 'K-Means Clustering & PCA Tutorial (YouTube)',
        youtubeUrl: ytSearch('K-Means clustering elbow method PCA explained'),
        docUrl: 'https://scikit-learn.org/stable/modules/clustering.html',
      },
      {
        topic: 'LLM Prompting & RAG Foundations',
        summary: 'Ground LLM answers with retrieval context, chunking, embeddings, and deterministic fallback logic.',
        youtubeTitle: 'RAG Architecture & LLM Engineering Explained (YouTube)',
        youtubeUrl: ytSearch('RAG retrieval augmented generation explained tutorial'),
        docUrl: 'https://ai.google.dev/gemini-api/docs',
      },
    ],
  },
  {
    skill: 'System Design & Architecture',
    category: 'Core CS & DSA',
    studyStrategy:
      'Study horizontal vs vertical scaling, load balancers, caching (Redis/CDN), DB sharding/replication, message queues, and rate limiting.',
    milestoneTarget: '10–12 hours study + design URL Shortener, Chat App & Feed',
    quickNotes:
      'Start every system design interview with functional/non-functional requirements and QPS/storage math. Read-heavy systems benefit from CDN + Redis Cache-Aside + Read Replicas; write-heavy systems use partitioning/sharding + async Kafka/queues.',
    resources: [
      { title: 'Gaurav Sen — System Design Playlist (YouTube)', url: 'https://www.youtube.com/playlist?list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX', platform: 'YouTube (Gaurav Sen)', resourceType: 'YouTube Playlist', isFree: true },
      { title: 'Piyush Garg — System Design for Beginners (YouTube)', url: ytSearch('Piyush Garg system design playlist'), platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: 'System Design Primer (GitHub)', url: 'https://github.com/donnemartin/system-design-primer', platform: 'GitHub', resourceType: 'Documentation', isFree: true },
    ],
    topics: [
      {
        topic: 'Load Balancing, CDN & Caching Strategies',
        summary: 'Use Round Robin/Consistent Hashing LBs and Cache-Aside vs Write-Through Redis caching.',
        youtubeTitle: 'Load Balancers & Caching Redis Explained (YouTube)',
        youtubeUrl: ytSearch('System design load balancer CDN Redis cache aside'),
        docUrl: 'https://github.com/donnemartin/system-design-primer#cache',
      },
      {
        topic: 'Database Sharding, Replication & CAP Theorem',
        summary: 'Balance Consistency vs Availability during network partitions and partition large tables horizontally.',
        youtubeTitle: 'CAP Theorem & DB Sharding Explained (YouTube)',
        youtubeUrl: ytSearch('CAP theorem database sharding replication system design'),
        docUrl: 'https://github.com/donnemartin/system-design-primer#database',
      },
      {
        topic: 'Rate Limiting & Message Queues',
        summary: 'Protect APIs with Token Bucket / Sliding Window limiters and decouple spikes via Kafka/RabbitMQ.',
        youtubeTitle: 'Rate Limiter & Message Queues System Design (YouTube)',
        youtubeUrl: ytSearch('Rate limiter token bucket message queue system design'),
        docUrl: 'https://github.com/donnemartin/system-design-primer#asynchronism',
      },
    ],
  },
  {
    skill: 'Operating Systems (OS)',
    category: 'Core CS & DSA',
    studyStrategy:
      'Focus on Process vs Thread, CPU Scheduling algorithms, Deadlocks (Coffman conditions & Banker algorithm), Semaphores/Mutex, and Virtual Memory/Paging.',
    milestoneTarget: '10 hours study + revise top 40 OS MCA interview questions',
    quickNotes:
      'Processes have isolated memory spaces; threads share code/heap/data within a process. Four deadlock conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait. Page Fault occurs when a referenced virtual page is not in physical RAM.',
    resources: [
      { title: 'Gate Smashers — Complete Operating System (YouTube Playlist)', url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p', platform: 'YouTube (Gate Smashers)', resourceType: 'YouTube Playlist', isFree: true },
      { title: 'Love Babbar — OS Placement Sheet & Lectures (YouTube)', url: ytSearch('Love Babbar operating system complete placement'), platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: 'GeeksforGeeks Operating Systems Notes', url: 'https://www.geeksforgeeks.org/operating-systems/', platform: 'GeeksforGeeks', resourceType: 'Website', isFree: true },
    ],
    topics: [
      {
        topic: 'Process Synchronization, Mutex & Semaphores',
        summary: 'Solve critical section problems (Producer-Consumer, Dining Philosophers) preventing race conditions.',
        youtubeTitle: 'Process Synchronization Mutex Semaphore (YouTube)',
        youtubeUrl: ytSearch('Gate Smashers process synchronization semaphore mutex'),
        docUrl: 'https://www.geeksforgeeks.org/introduction-of-process-synchronization/',
      },
      {
        topic: 'CPU Scheduling & Deadlock Prevention',
        summary: 'Compare FCFS, SJF, Round Robin, SRTF, plus Deadlock prevention, avoidance, and recovery.',
        youtubeTitle: 'Deadlock & CPU Scheduling Full Lecture (YouTube)',
        youtubeUrl: ytSearch('Gate Smashers CPU scheduling and deadlock'),
        docUrl: 'https://www.geeksforgeeks.org/introduction-of-deadlock-in-operating-system/',
      },
      {
        topic: 'Virtual Memory, Paging & Thrashing',
        summary: 'Map logical to physical addresses using Page Tables & TLB, and study LRU/FIFO page replacement.',
        youtubeTitle: 'Paging Virtual Memory & TLB Explained (YouTube)',
        youtubeUrl: ytSearch('Gate Smashers paging virtual memory TLB'),
        docUrl: 'https://www.geeksforgeeks.org/virtual-memory-in-operating-system/',
      },
    ],
  },
  {
    skill: 'Computer Networks (CN)',
    category: 'Core CS & DSA',
    studyStrategy:
      'Master the 7 OSI vs 4 TCP/IP layers, TCP 3-Way Handshake vs UDP, HTTP/HTTPS & TLS, DNS resolution, Subnetting, and Status Codes.',
    milestoneTarget: '8–10 hours study + trace real browser requests in DevTools',
    quickNotes:
      'TCP guarantees ordered reliable delivery via SYN -> SYN-ACK -> ACK; UDP is connectionless and low-latency (video/DNS). HTTPS wraps HTTP inside TLS encryption. Memorize ports: HTTP 80, HTTPS 443, SSH 22, DNS 53, SMTP 587.',
    resources: [
      { title: 'Gate Smashers — Computer Networks Playlist (YouTube)', url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGFBD2-2joCpWOLUrDLvVV_', platform: 'YouTube (Gate Smashers)', resourceType: 'YouTube Playlist', isFree: true },
      { title: 'Kunal Kushwaha — Computer Networking Full Course (YouTube)', url: 'https://www.youtube.com/watch?v=IPvYjXCsTg8', platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: 'GeeksforGeeks Computer Networks', url: 'https://www.geeksforgeeks.org/computer-network-tutorials/', platform: 'GeeksforGeeks', resourceType: 'Website', isFree: true },
    ],
    topics: [
      {
        topic: 'OSI & TCP/IP Layers + Protocols',
        summary: 'Map Application (HTTP/DNS), Transport (TCP/UDP), Network (IP/ICMP), and Data Link (MAC/ARP) responsibilities.',
        youtubeTitle: 'OSI Model & TCP/IP Explained Simply (YouTube)',
        youtubeUrl: ytSearch('OSI model TCP IP layers computer networks'),
        docUrl: 'https://www.geeksforgeeks.org/open-systems-interconnection-model-osi/',
      },
      {
        topic: 'DNS, HTTP/HTTPS, TLS & REST Status Codes',
        summary: 'Follow how a browser resolves domain -> IP, performs TLS handshake, and handles 2xx/3xx/4xx/5xx responses.',
        youtubeTitle: 'What Happens When You Type a URL (YouTube)',
        youtubeUrl: ytSearch('DNS HTTPS TLS handshake what happens when you type URL'),
        docUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview',
      },
      {
        topic: 'IPv4 Subnetting, CIDR & Congestion Control',
        summary: 'Calculate network/broadcast addresses using subnet masks and understand TCP Slow Start.',
        youtubeTitle: 'IPv4 Subnetting & CIDR Made Easy (YouTube)',
        youtubeUrl: ytSearch('IPv4 subnetting CIDR computer networks tutorial'),
        docUrl: 'https://www.geeksforgeeks.org/introduction-to-subnetting/',
      },
    ],
  },
  {
    skill: 'Object-Oriented Programming (OOP)',
    category: 'Core CS & DSA',
    studyStrategy:
      'Practice the 4 Pillars (Encapsulation, Abstraction, Inheritance, Polymorphism), SOLID principles, Interfaces vs Abstract Classes, and classic Design Patterns (Singleton, Factory, Observer, Strategy).',
    milestoneTarget: '8 hours study + implement 4 SOLID & Design Pattern examples',
    quickNotes:
      'Compile-time polymorphism = method overloading; Runtime polymorphism = method overriding with dynamic dispatch. Favor composition over deep inheritance, and code to interfaces so modules stay testable and loosely coupled.',
    resources: [
      { title: 'Kunal Kushwaha — OOP Full Playlist in Java (YouTube)', url: 'https://www.youtube.com/playlist?list=PL9gnSGHSqcno1G3XjUbwzXHL8_EttOuKk', platform: 'YouTube', resourceType: 'YouTube Playlist', isFree: true },
      { title: 'Refactoring Guru — Design Patterns & SOLID', url: 'https://refactoring.guru/design-patterns', platform: 'Refactoring.Guru', resourceType: 'Website', isFree: true },
    ],
    topics: [
      {
        topic: '4 Pillars & Polymorphism Internals',
        summary: 'Apply Encapsulation, Inheritance, Abstraction, and Overload vs Override polymorphism cleanly.',
        youtubeTitle: 'OOP Concepts Encapsulation Inheritance Polymorphism (YouTube)',
        youtubeUrl: ytSearch('OOP 4 pillars encapsulation polymorphism abstraction'),
        docUrl: 'https://www.geeksforgeeks.org/object-oriented-programming-oops-concept-in-java/',
      },
      {
        topic: 'SOLID Principles in Production Code',
        summary: 'Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.',
        youtubeTitle: 'SOLID Principles with Real Code Examples (YouTube)',
        youtubeUrl: ytSearch('SOLID design principles real world examples'),
        docUrl: 'https://www.digitalocean.com/community/conceptual-articles/s-o-l-i-d-the-first-five-principles-of-object-oriented-design',
      },
      {
        topic: 'Singleton, Factory, Strategy & Observer Patterns',
        summary: 'Recognize when to apply creational and behavioral design patterns in interviews and backend projects.',
        youtubeTitle: 'Top Design Patterns for Interviews (YouTube)',
        youtubeUrl: ytSearch('Singleton Factory Observer Strategy design pattern'),
        docUrl: 'https://refactoring.guru/design-patterns/catalog',
      },
    ],
  },
  {
    skill: 'C & C++ Programming',
    category: 'Core CS & DSA',
    studyStrategy:
      'Master Pointers & Dynamic Memory (malloc/new/RAII), Pass-by-Value vs Reference, C++ STL (vector, unordered_map, set, priority_queue), and Memory Layout (Stack vs Heap).',
    milestoneTarget: '12 hours study + solve 30 STL problems',
    quickNotes:
      'Use `unordered_map` for O(1) average lookup and `map` when sorted keys are needed. Pass large vectors/strings by `const T&` reference to prevent unnecessary O(n) copies, and avoid dangling pointers using smart pointers (`unique_ptr`, `shared_ptr`).',
    resources: [
      { title: 'CodeWithHarry — C++ Complete Course (YouTube)', url: ytSearch('CodeWithHarry C++ complete tutorial'), platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: 'Striver — C++ STL Complete One-Shot (YouTube)', url: ytSearch('Striver C++ STL one shot'), platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: 'cppreference Official Reference', url: 'https://en.cppreference.com/w/', platform: 'cppreference', resourceType: 'Documentation', isFree: true },
    ],
    topics: [
      {
        topic: 'Pointers, References & Memory Layout',
        summary: 'Differentiate Stack vs Heap allocation, pointer arithmetic, references, and avoiding memory leaks.',
        youtubeTitle: 'Pointers & Memory Management in C/C++ (YouTube)',
        youtubeUrl: ytSearch('Pointers stack heap memory C++ explained'),
        docUrl: 'https://www.geeksforgeeks.org/pointers-in-c-and-c-set-1-introduction-arithmetic-and-array/',
      },
      {
        topic: 'C++ Standard Template Library (STL)',
        summary: 'Use vector, pair, map, unordered_map, set, stack, queue, and custom comparators in sort().',
        youtubeTitle: 'Complete C++ STL for Placements (YouTube)',
        youtubeUrl: ytSearch('C++ STL complete tutorial containers iterators'),
        docUrl: 'https://en.cppreference.com/w/cpp/container',
      },
    ],
  },
  {
    skill: 'Cloud Computing (AWS & Deployment)',
    category: 'DevOps & Cloud',
    studyStrategy:
      'Understand IaaS/PaaS/SaaS, EC2, S3 object storage, IAM least-privilege roles, Serverless Lambda, VPC basics, and deploying MERN/Python apps on Render/Vercel.',
    milestoneTarget: '8–10 hours study + deploy full-stack app + configure CORS & Env vars',
    quickNotes:
      'Never hardcode IAM/cloud secrets in repos. Use Vercel/Netlify for React SPA static builds (remember client-side rewrite rule to index.html), Render/Railway for Node/Python APIs, and MongoDB Atlas with IP & strong credentials.',
    resources: [
      { title: 'FreeCodeCamp — AWS Certified Cloud Practitioner Course (YouTube)', url: 'https://www.youtube.com/watch?v=SOTamWNgDKc', platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: 'AWS Cloud Essentials Official Training', url: 'https://aws.amazon.com/training/digital/', platform: 'AWS Skill Builder', resourceType: 'Course', isFree: true },
    ],
    topics: [
      {
        topic: 'IAM, EC2, S3 & Cloud Models',
        summary: 'Compare Compute (EC2/Lambda), Storage (S3/EBS), and IAM policy least-privilege security.',
        youtubeTitle: 'AWS Core Services EC2 S3 IAM Explained (YouTube)',
        youtubeUrl: ytSearch('AWS EC2 S3 IAM Lambda crash course'),
        docUrl: 'https://docs.aws.amazon.com/',
      },
      {
        topic: 'Full-Stack Deployment (Vercel + Render + Atlas)',
        summary: 'Configure VITE_API_URL, CORS origin allowlists, health checks, and environment secrets cleanly.',
        youtubeTitle: 'Deploy Full Stack MERN App Vercel Render Atlas (YouTube)',
        youtubeUrl: ytSearch('Deploy MERN stack Render Vercel MongoDB Atlas'),
        docUrl: 'https://render.com/docs',
      },
    ],
  },
];

const ALL_CURATED_SUBJECTS = [...STUDY_MATERIAL_CATALOG, ...EXTENDED_STUDY_CATALOG];

const searchCache = new Map();

const fetchWikipediaSummary = async (query) => {
  const cleanTitle = query.trim().replace(/\s+/g, '_');
  if (!cleanTitle) return null;

  return new Promise((resolve) => {
    const req = https.get(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTitle)}`,
      {
        headers: { 'User-Agent': 'StudentPulseAI/1.0 (Academic Learning Hub)' },
        timeout: 3500,
      },
      (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          return resolve(null);
        }
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            if (parsed?.extract && parsed.type !== 'disambiguation') {
              return resolve({
                title: parsed.title,
                extract: parsed.extract,
                url: parsed.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(cleanTitle)}`,
              });
            }
          } catch {}
          resolve(null);
        });
      }
    );
    req.on('error', () => resolve(null));
    req.on('timeout', () => {
      req.destroy();
      resolve(null);
    });
  });
};

const safeJsonParse = (rawText = '') => {
  const stripped = String(rawText)
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(stripped);
};

const buildDeterministicStudyPack = async (query) => {
  const wiki = await fetchWikipediaSummary(query);
  const topicTitle = wiki?.title || query.trim();

  return {
    skill: topicTitle,
    category: 'On-Demand Study Pack',
    isDynamic: true,
    source: wiki ? 'wikipedia-grounded-guide' : 'curated-multi-platform-guide',
    studyStrategy: `Start with a 15–20 minute conceptual overview of "${topicTitle}", write down core syntax/architecture rules, then implement 2 hands-on mini-examples or solve 5 practice questions.`,
    milestoneTarget: `4–6 hours focused study + 1 practical implementation on ${topicTitle}`,
    quickNotes:
      wiki?.extract ||
      `${topicTitle} is an essential software engineering / computer science concept. Break your revision into: (1) Core definition & why it exists, (2) Real-world architecture or syntax usage, (3) Edge cases & time/space trade-offs, and (4) Common MCA & placement interview questions.`,
    topics: [
      {
        topic: `${topicTitle} — Core Fundamentals & Intuition`,
        summary: `Understand why ${topicTitle} is used, core terminology, and beginner-to-intermediate mental models.`,
        youtubeTitle: `${topicTitle} Full Concept Explained (YouTube)`,
        youtubeUrl: ytSearch(`${topicTitle} explained clearly tutorial`),
        docUrl: wiki?.url || gfgSearch(topicTitle),
      },
      {
        topic: `${topicTitle} — Practical Examples & Implementation`,
        summary: `Step-by-step coding walkthrough, common configuration patterns, and real project usage of ${topicTitle}.`,
        youtubeTitle: `${topicTitle} Hands-on Coding Tutorial (YouTube)`,
        youtubeUrl: ytSearch(`${topicTitle} hands on project tutorial`),
        docUrl: gfgSearch(`${topicTitle} examples`),
      },
      {
        topic: `${topicTitle} — Common Pitfalls & Best Practices`,
        summary: `Learn performance trade-offs, security mistakes to avoid, and production debugging tips for ${topicTitle}.`,
        youtubeTitle: `${topicTitle} Best Practices & Mistakes (YouTube)`,
        youtubeUrl: ytSearch(`${topicTitle} best practices deep dive`),
        docUrl: devDocsSearch(topicTitle),
      },
      {
        topic: `${topicTitle} — Placement Interview Questions`,
        summary: `Review most-asked viva, MCA exam, and technical interview questions with concise sample answers on ${topicTitle}.`,
        youtubeTitle: `${topicTitle} Interview Questions & Answers (YouTube)`,
        youtubeUrl: ytSearch(`${topicTitle} interview questions and answers`),
        docUrl: gfgSearch(`${topicTitle} interview questions`),
      },
    ],
    resources: [
      { title: `YouTube Video Lectures: ${topicTitle}`, url: ytSearch(`${topicTitle} complete tutorial`), platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: `YouTube Hindi/Hinglish: ${topicTitle}`, url: ytSearch(`${topicTitle} tutorial in hindi`), platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
      { title: `GeeksforGeeks Articles: ${topicTitle}`, url: gfgSearch(topicTitle), platform: 'GeeksforGeeks', resourceType: 'Website', isFree: true },
      { title: `MDN / DevDocs Lookup: ${topicTitle}`, url: mdnSearch(topicTitle), platform: 'MDN Web Docs', resourceType: 'Documentation', isFree: true },
      ...(wiki
        ? [{ title: `Wikipedia Reference: ${wiki.title}`, url: wiki.url, platform: 'Wikipedia', resourceType: 'Website', isFree: true }]
        : []),
    ],
  };
};

const generateDynamicStudyPack = async (rawQuery) => {
  const cleanQuery = String(rawQuery || '').trim();
  if (!cleanQuery) return null;

  const cacheKey = cleanQuery.toLowerCase();
  if (searchCache.has(cacheKey)) {
    return searchCache.get(cacheKey);
  }

  let pack = null;

  if (process.env.GEMINI_API_KEY) {
    try {
      const prompt = `You are an expert Computer Science & MCA Placement Educator for StudentPulse AI.
The student searched for the study topic: "${cleanQuery}".
Return ONLY valid JSON (no markdown fences) with this exact structure:
{
  "skill": "Clean capitalized topic title",
  "category": "Short subject category like Backend, Core CS, Cloud, AI/ML, DSA, or Web",
  "quickNotes": "Detailed 4-5 sentence high-yield revision summary with key concepts, formulas/syntax, and real-world use cases.",
  "studyStrategy": "2-sentence Kaise Padhein step-by-step study guide.",
  "milestoneTarget": "Realistic study hours + concrete mini-project or practice goal (e.g. '5-6 hours + 1 mini API').",
  "topics": [
    {
      "topic": "Subtopic 1 title",
      "summary": "Clear 2-sentence explanation with an example.",
      "youtubeQuery": "best exact YouTube search query for Subtopic 1",
      "docKeyword": "concise search keyword for docs"
    }
  ],
  "interviewQuestions": [
    {
      "question": "Common placement/viva question on this topic",
      "answer": "Concise 2-3 line crisp model answer"
    }
  ]
}
Include exactly 4 subtopics in "topics" and 3 items in "interviewQuestions".`;

      const aiText = await generateWithGemini({ prompt, timeoutMs: 12000 });
      const parsed = safeJsonParse(aiText);

      if (parsed?.quickNotes && Array.isArray(parsed?.topics) && parsed.topics.length > 0) {
        const title = parsed.skill || cleanQuery;
        pack = {
          skill: title,
          category: parsed.category || 'AI-Curated Subject',
          isDynamic: true,
          source: 'gemini-ai',
          quickNotes: parsed.quickNotes,
          studyStrategy:
            parsed.studyStrategy ||
            `Review core fundamentals first, watch a structured walkthrough, and code small examples on ${title}.`,
          milestoneTarget: parsed.milestoneTarget || `5–6 hours + hands-on revision on ${title}`,
          interviewQuestions: Array.isArray(parsed.interviewQuestions) ? parsed.interviewQuestions : [],
          topics: parsed.topics.slice(0, 5).map((t) => ({
            topic: t.topic || title,
            summary: t.summary || '',
            youtubeTitle: `Watch: ${t.topic || title} (YouTube)`,
            youtubeUrl: ytSearch(t.youtubeQuery || `${title} ${t.topic || ''} tutorial`),
            docUrl: gfgSearch(t.docKeyword || `${title} ${t.topic || ''}`),
          })),
          resources: [
            { title: `YouTube Complete Course: ${title}`, url: ytSearch(`${title} complete tutorial`), platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
            { title: `YouTube Hindi/Hinglish: ${title}`, url: ytSearch(`${title} tutorial in hindi`), platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
            { title: `GeeksforGeeks: ${title}`, url: gfgSearch(title), platform: 'GeeksforGeeks', resourceType: 'Website', isFree: true },
            { title: `DevDocs / Reference: ${title}`, url: devDocsSearch(title), platform: 'DevDocs', resourceType: 'Documentation', isFree: true },
            { title: `MDN Search: ${title}`, url: mdnSearch(title), platform: 'MDN', resourceType: 'Documentation', isFree: true },
          ],
        };
      }
    } catch (err) {
      console.warn('⚠️ Dynamic Gemini Study Pack fallback:', err.message);
    }
  }

  if (!pack) {
    pack = await buildDeterministicStudyPack(cleanQuery);
  }

  if (searchCache.size >= 200) {
    const firstKey = searchCache.keys().next().value;
    searchCache.delete(firstKey);
  }
  searchCache.set(cacheKey, pack);
  return pack;
};

const searchCuratedCatalog = (rawQuery) => {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) return ALL_CURATED_SUBJECTS;

  return ALL_CURATED_SUBJECTS.filter((entry) => {
    return (
      entry.skill.toLowerCase().includes(q) ||
      entry.category?.toLowerCase().includes(q) ||
      entry.quickNotes?.toLowerCase().includes(q) ||
      (entry.topics || []).some(
        (t) => t.topic.toLowerCase().includes(q) || t.summary.toLowerCase().includes(q)
      ) ||
      (entry.resources || []).some((r) => r.title.toLowerCase().includes(q))
    );
  });
};

const getFullCuratedResourcesCatalog = () => {
  return ALL_CURATED_SUBJECTS;
};

module.exports = {
  EXTENDED_STUDY_CATALOG,
  ALL_CURATED_SUBJECTS,
  getFullCuratedResourcesCatalog,
  searchCuratedCatalog,
  generateDynamicStudyPack,
};
