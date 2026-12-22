/**
 * Complete Topic-Level Study Material, Quick Notes, Websites & YouTube Catalog
 * Covers all 10 core technical skills + every topic in the assessment bank & career roadmaps.
 */

const ytSearch = (query) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

const STUDY_MATERIAL_CATALOG = [
  {
    skill: 'HTML',
    category: 'Frontend',
    studyStrategy:
      'Focus on Semantic HTML5 tags (<article>, <section>, <nav>), accessible forms (<label for>), ARIA attributes, and SEO meta tags.',
    milestoneTarget: '5–6 hours study + 1 semantic accessible portfolio page',
    quickNotes:
      'Use <article> for standalone reusable content, <section> for thematic grouping, <label for="id"> to bind inputs for screen readers, <meta name="viewport"> for mobile 1:1 scaling, and rel="noopener noreferrer" with target="_blank" to stop reverse tabnabbing.',
    resources: [
      { title: 'Traversy Media — HTML5 Crash Course (YouTube)', url: 'https://www.youtube.com/watch?v=UB1O30fR-EE', platform: 'YouTube (Traversy Media)', resourceType: 'YouTube Video', isFree: true },
      { title: 'Apna College — HTML Complete Tutorial in Hindi (YouTube)', url: 'https://www.youtube.com/watch?v=HcOc7P5BMi4', platform: 'YouTube (Apna College)', resourceType: 'YouTube Video', isFree: true },
      { title: 'MDN Learn HTML & Accessibility Docs', url: 'https://developer.mozilla.org/en-US/docs/Learn/HTML', platform: 'MDN Web Docs', resourceType: 'Documentation', isFree: true },
      { title: 'freeCodeCamp Responsive Web Design Certification', url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', platform: 'freeCodeCamp', resourceType: 'Course', isFree: true },
    ],
    topics: [
      {
        topic: 'Semantic HTML',
        summary: 'Use meaningful tags (<header>, <nav>, <main>, <article>, <section>, <footer>) instead of generic <div>s for SEO and screen readers.',
        youtubeTitle: 'Semantic HTML5 Tags Explained (YouTube)',
        youtubeUrl: ytSearch('Semantic HTML5 tags tutorial explained'),
        docUrl: 'https://developer.mozilla.org/en-US/docs/Glossary/Semantics#semantics_in_html',
      },
      {
        topic: 'Forms & Accessibility',
        summary: 'Always pair <label for="inputId"> with inputs, use native types (type="email", required), and supply descriptive alt & ARIA labels.',
        youtubeTitle: 'HTML Forms & Web Accessibility a11y (YouTube)',
        youtubeUrl: ytSearch('HTML forms and accessibility a11y tutorial'),
        docUrl: 'https://developer.mozilla.org/en-US/docs/Learn/Forms',
      },
      {
        topic: 'SEO & Meta Tags',
        summary: 'Configure <meta name="viewport" content="width=device-width, initial-scale=1.0">, <title>, and <meta name="description"> for mobile rendering & search indexing.',
        youtubeTitle: 'HTML Meta Tags & Viewport SEO Tutorial (YouTube)',
        youtubeUrl: ytSearch('HTML viewport meta tag and SEO basics'),
        docUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag',
      },
      {
        topic: 'DOM Attributes & Security',
        summary: 'Add rel="noopener noreferrer" on target="_blank" links to isolate window.opener access and prevent reverse tabnabbing.',
        youtubeTitle: 'HTML Link Security noopener noreferrer (YouTube)',
        youtubeUrl: ytSearch('HTML target blank rel noopener noreferrer security'),
        docUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel/noopener',
      },
      {
        topic: 'Web Storage & Semantic Tags',
        summary: 'Use input validation types (email, url, number) and understand localStorage vs sessionStorage limits.',
        youtubeTitle: 'HTML5 Input Validation & Web Storage (YouTube)',
        youtubeUrl: ytSearch('HTML5 input types validation and localStorage'),
        docUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API',
      },
    ],
  },
  {
    skill: 'CSS',
    category: 'Frontend',
    studyStrategy:
      'Master Box Model (box-sizing: border-box), Flexbox (justify-content & align-items), CSS Grid (auto-fit minmax), Specificity, and Tailwind utility classes.',
    milestoneTarget: '8–10 hours study + Flexbox Froggy + 2 responsive dashboard layouts',
    quickNotes:
      'box-sizing: border-box keeps padding & borders inside declared width. Flexbox aligns 1D rows/columns (justify-content = main axis, align-items = cross axis). Grid handles 2D layouts cleanly with repeat(auto-fit, minmax(250px, 1fr)). Specificity hierarchy: inline > #id > .class > tag (!important overrides all).',
    resources: [
      { title: 'Kevin Powell — Mastering Modern CSS (YouTube Channel)', url: 'https://www.youtube.com/@KevinPowell', platform: 'YouTube (Kevin Powell)', resourceType: 'YouTube Channel', isFree: true },
      { title: 'Chai aur Code — CSS & Tailwind Tutorials (YouTube)', url: 'https://www.youtube.com/@chaiaurcode', platform: 'YouTube (Chai aur Code)', resourceType: 'YouTube Channel', isFree: true },
      { title: 'CSS-Tricks Complete Flexbox & Grid Guide', url: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/', platform: 'CSS-Tricks', resourceType: 'Website', isFree: true },
      { title: 'Tailwind CSS Official Documentation', url: 'https://tailwindcss.com/docs', platform: 'Tailwind CSS', resourceType: 'Documentation', isFree: true },
      { title: 'Flexbox Froggy Interactive Game', url: 'https://flexboxfroggy.com/', platform: 'Flexbox Froggy', resourceType: 'Practice', isFree: true },
    ],
    topics: [
      {
        topic: 'Flexbox Layout',
        summary: 'Use display: flex; justify-content controls main axis alignment, while align-items controls cross-axis centering.',
        youtubeTitle: 'CSS Flexbox in 15 Minutes (YouTube)',
        youtubeUrl: ytSearch('CSS Flexbox tutorial full guide'),
        docUrl: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/',
      },
      {
        topic: 'CSS Box Model',
        summary: 'Content + Padding + Border + Margin. Set box-sizing: border-box globally so declared widths stay predictable.',
        youtubeTitle: 'CSS Box Model & border-box Explained (YouTube)',
        youtubeUrl: ytSearch('CSS box model box-sizing border-box explained'),
        docUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/box-sizing',
      },
      {
        topic: 'CSS Specificity',
        summary: 'Order of precedence: !important > inline styles > ID (#id) > Class/Attribute/Pseudo-class (.cls) > Element (p).',
        youtubeTitle: 'CSS Specificity & Cascade Rules (YouTube)',
        youtubeUrl: ytSearch('CSS specificity hierarchy explained'),
        docUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Specificity',
      },
      {
        topic: 'CSS Grid Layout',
        summary: '2D layout system. Use grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)) for responsive card grids without media queries.',
        youtubeTitle: 'CSS Grid Layout Crash Course (YouTube)',
        youtubeUrl: ytSearch('CSS Grid tutorial crash course Kevin Powell'),
        docUrl: 'https://css-tricks.com/snippets/css/complete-guide-grid/',
      },
      {
        topic: 'Positioning & Stacking Context',
        summary: 'static, relative, absolute, fixed, sticky (scrolls relatively until offset threshold, then sticks inside parent), plus z-index.',
        youtubeTitle: 'CSS Position Sticky vs Fixed vs Absolute (YouTube)',
        youtubeUrl: ytSearch('CSS position sticky vs fixed relative absolute'),
        docUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/position',
      },
    ],
  },
  {
    skill: 'JavaScript',
    category: 'Language',
    studyStrategy:
      'Start with ES6 syntax & array methods (map/filter/reduce), then master Lexical Scope, Closures, Prototypes, Promises (all vs allSettled), and Event Loop.',
    milestoneTarget: '12–15 hours study + 3 vanilla JS mini-apps + 15 output-prediction drills',
    quickNotes:
      'Closures retain access to outer lexical variables after outer function returns. Event Loop drains synchronous Call Stack first -> Microtasks (Promises/.then) -> Macrotasks (setTimeout). Promise.all() fails fast; Promise.allSettled() waits for all.',
    resources: [
      { title: 'Namaste JavaScript — Closures & Event Loop (YouTube Playlist)', url: 'https://www.youtube.com/playlist?list=PLlasXeu85E9cQ32gLCvAvr9vNaUccPVNP', platform: 'YouTube (Akshay Saini)', resourceType: 'YouTube Video', isFree: true },
      { title: 'Chai aur JavaScript Complete Series (YouTube)', url: 'https://www.youtube.com/playlist?list=PLu71SKxNbfoBuX3f4EOACle2y-tRC5Q37', platform: 'YouTube (Chai aur Code)', resourceType: 'YouTube Video', isFree: true },
      { title: 'JavaScript.info — Modern JS Interactive Tutorial', url: 'https://javascript.info/', platform: 'JavaScript.info', resourceType: 'Website', isFree: true },
      { title: 'MDN JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', platform: 'MDN Web Docs', resourceType: 'Documentation', isFree: true },
    ],
    topics: [
      {
        topic: 'Scope & Closures',
        summary: 'Inner functions preserve lexical references to outer scope variables even after outer execution finishes (used in counters, memoization, debouncing).',
        youtubeTitle: 'JavaScript Closures & Lexical Scope (YouTube)',
        youtubeUrl: ytSearch('Namaste JavaScript closures explained'),
        docUrl: 'https://javascript.info/closure',
      },
      {
        topic: 'Asynchronous Event Loop',
        summary: 'Execution priority: Synchronous Call Stack -> Microtask Queue (Promise callbacks/queueMicrotask) -> Callback/Macrotask Queue (setTimeout/I/O).',
        youtubeTitle: 'JavaScript Event Loop & Microtask Queue (YouTube)',
        youtubeUrl: ytSearch('JavaScript Event Loop Microtask Macrotask Akshay Saini'),
        docUrl: 'https://javascript.info/event-loop',
      },
      {
        topic: 'Prototypes & Objects',
        summary: 'Every JS object delegates missing property lookups along [[Prototype]]. typeof null === "object" is a legacy quirk, though null is primitive.',
        youtubeTitle: 'JavaScript Prototypes & Inheritance (YouTube)',
        youtubeUrl: ytSearch('JavaScript prototype and prototypal inheritance'),
        docUrl: 'https://javascript.info/prototypes',
      },
      {
        topic: 'ES6 Array Methods',
        summary: 'map() returns transformed new array; filter() selects matching items; reduce() accumulates a single value; forEach() iterates without returning.',
        youtubeTitle: 'JavaScript map filter reduce Explained (YouTube)',
        youtubeUrl: ytSearch('JavaScript map filter reduce tutorial'),
        docUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array',
      },
      {
        topic: 'Promises & Concurrency',
        summary: 'Promise.all() rejects on the first failure; Promise.allSettled() waits for every promise returning { status, value/reason }.',
        youtubeTitle: 'Promise.all vs Promise.allSettled vs Promise.race (YouTube)',
        youtubeUrl: ytSearch('JavaScript Promise.all vs Promise.allSettled'),
        docUrl: 'https://javascript.info/promise-api',
      },
    ],
  },
  {
    skill: 'React',
    category: 'Frontend',
    studyStrategy:
      'Build functional components with top-level Hooks: useState, useEffect (+ cleanup), Context API, React Router, and performance hooks (useMemo/useCallback).',
    milestoneTarget: '15–18 hours study + 2 stateful React apps (Dashboard + CRUD)',
    quickNotes:
      'Only call Hooks at top level (never inside loops/conditions). Always use stable IDs as list `key` (never array index on mutable lists). useEffect return function cleans listeners/timers on unmount & before re-runs. useMemo caches values; useCallback caches functions.',
    resources: [
      { title: 'Chai aur React — Full React Playlist (YouTube)', url: 'https://www.youtube.com/playlist?list=PLu71SKxNbfoDqgPchmvIsL4hTnJIrtige', platform: 'YouTube (Chai aur Code)', resourceType: 'YouTube Video', isFree: true },
      { title: 'freeCodeCamp Full React Course (YouTube)', url: 'https://www.youtube.com/watch?v=bMknfKXIFA8', platform: 'YouTube (freeCodeCamp)', resourceType: 'YouTube Video', isFree: true },
      { title: 'Official React Learn Documentation', url: 'https://react.dev/learn', platform: 'React.dev', resourceType: 'Documentation', isFree: true },
      { title: 'Frontend Mentor React UI Challenges', url: 'https://www.frontendmentor.io/challenges', platform: 'Frontend Mentor', resourceType: 'Practice', isFree: true },
    ],
    topics: [
      {
        topic: 'Hooks & State',
        summary: 'Hooks rely on consistent call order across renders — always invoke useState/useEffect unconditionally at the top level of components.',
        youtubeTitle: 'React Hooks Rules & useState Deep Dive (YouTube)',
        youtubeUrl: ytSearch('React useState and rules of hooks tutorial'),
        docUrl: 'https://react.dev/reference/rules/rules-of-hooks',
      },
      {
        topic: 'useEffect Hook',
        summary: 'Synchronizes components with external APIs/events. Return a cleanup function to clear intervals/listeners on unmount or dependency change.',
        youtubeTitle: 'React useEffect & Cleanup Explained (YouTube)',
        youtubeUrl: ytSearch('React useEffect cleanup function tutorial'),
        docUrl: 'https://react.dev/learn/synchronizing-with-effects',
      },
      {
        topic: 'Memoization & Performance',
        summary: 'useMemo(() => compute(), deps) memoizes expensive derived values; useCallback(fn, deps) preserves function identity for React.memo children.',
        youtubeTitle: 'useMemo vs useCallback in React (YouTube)',
        youtubeUrl: ytSearch('React useMemo vs useCallback explained'),
        docUrl: 'https://react.dev/reference/react/useMemo',
      },
      {
        topic: 'Lists & Reconciliation',
        summary: 'Unique stable `key` props let React diff list additions/reorders accurately without mixing up component state.',
        youtubeTitle: 'React Keys & Virtual DOM Reconciliation (YouTube)',
        youtubeUrl: ytSearch('React keys reconciliation why not use index'),
        docUrl: 'https://react.dev/learn/rendering-lists',
      },
      {
        topic: 'Context API & Architecture',
        summary: 'Avoid prop drilling using createContext + useContext; all consuming components re-render when Provider value changes.',
        youtubeTitle: 'React Context API Complete Tutorial (YouTube)',
        youtubeUrl: ytSearch('React Context API useContext tutorial'),
        docUrl: 'https://react.dev/learn/passing-data-deeply-with-context',
      },
    ],
  },
  {
    skill: 'Java',
    category: 'Language',
    studyStrategy:
      'Master OOP (final, abstract vs interface, SOLID), Collections internals (HashMap vs Hashtable, ArrayList), Exceptions, Streams, and Spring Boot REST APIs.',
    milestoneTarget: '20–25 hours study + 1 Spring Boot + JPA JWT REST project',
    quickNotes:
      'Objects live on Heap; local primitives & call frames live on Thread Stack. HashMap permits 1 null key and is unsynchronized; Hashtable rejects nulls & is synchronized. Checked exceptions enforce try/throws at compile-time; collect() is a terminal Stream op.',
    resources: [
      { title: 'Telusko — Java & Spring Boot Tutorials (YouTube)', url: 'https://www.youtube.com/@Telusko', platform: 'YouTube (Telusko)', resourceType: 'YouTube Channel', isFree: true },
      { title: 'Kunal Kushwaha — Java + DSA Bootcamp (YouTube)', url: 'https://www.youtube.com/playlist?list=PL9gnSGHSqcnr_DxHsP7AW9ftq0AtAyYqJ', platform: 'YouTube (Kunal Kushwaha)', resourceType: 'YouTube Video', isFree: true },
      { title: 'Official Spring Boot Guides', url: 'https://spring.io/guides', platform: 'Spring.io', resourceType: 'Documentation', isFree: true },
      { title: 'Oracle Java Documentation', url: 'https://docs.oracle.com/en/java/', platform: 'Oracle Docs', resourceType: 'Documentation', isFree: true },
    ],
    topics: [
      {
        topic: 'OOP Concepts',
        summary: '`final` prevents class inheritance, method overriding, and variable reassignment. Understand abstraction, polymorphism, and encapsulation.',
        youtubeTitle: 'Java OOP Concepts & final Keyword (YouTube)',
        youtubeUrl: ytSearch('Java OOP concepts final keyword Telusko'),
        docUrl: 'https://docs.oracle.com/javase/tutorial/java/concepts/',
      },
      {
        topic: 'Collections Framework',
        summary: 'Compare List/Set/Map. Know HashMap bucket hashing, Java 8 Red-Black treeification, and ConcurrentHashMap vs Hashtable.',
        youtubeTitle: 'Java Collections & HashMap Internal Working (YouTube)',
        youtubeUrl: ytSearch('Java HashMap internal working Collections framework'),
        docUrl: 'https://docs.oracle.com/javase/8/docs/technotes/guides/collections/overview.html',
      },
      {
        topic: 'JVM & Memory Management',
        summary: 'Heap stores object instances (garbage-collected); Thread Stack holds local primitive variables & stack frames; Metaspace holds class metadata.',
        youtubeTitle: 'JVM Memory Architecture Stack vs Heap (YouTube)',
        youtubeUrl: ytSearch('JVM memory architecture heap stack metaspace Java'),
        docUrl: 'https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html',
      },
      {
        topic: 'Exception Handling',
        summary: 'Checked exceptions (IOException, SQLException) require handling at compile time; Unchecked (NullPointerException, RuntimeException) occur at runtime.',
        youtubeTitle: 'Checked vs Unchecked Exceptions in Java (YouTube)',
        youtubeUrl: ytSearch('Java checked vs unchecked exceptions try catch'),
        docUrl: 'https://docs.oracle.com/javase/tutorial/essential/exceptions/',
      },
      {
        topic: 'Streams & Functional Java',
        summary: 'Intermediate ops (filter, map, sorted) are lazy; terminal ops (collect, count, forEach, reduce) trigger pipeline evaluation.',
        youtubeTitle: 'Java 8 Streams API Tutorial (YouTube)',
        youtubeUrl: ytSearch('Java 8 streams map filter collect Telusko'),
        docUrl: 'https://docs.oracle.com/javase/8/docs/api/java/util/stream/Stream.html',
      },
    ],
  },
  {
    skill: 'Python',
    category: 'Language',
    studyStrategy:
      'Learn tuples vs lists/dicts, comprehensions, decorators, lazy generators (yield), GIL vs multiprocessing/asyncio, and build FastAPI/Pandas workflows.',
    milestoneTarget: '15–20 hours study + 1 FastAPI REST backend or Pandas data pipeline',
    quickNotes:
      'Tuples & strings are immutable; lists, dicts, and sets are mutable. Generators (`yield`) compute items lazily in O(1) memory. Decorators wrap functions cleanly via `@wrapper`. Use `multiprocessing` for true multi-core CPU parallelism beyond CPython GIL.',
    resources: [
      { title: 'Corey Schafer — Python Deep Dive Tutorials (YouTube)', url: 'https://www.youtube.com/@coreyms', platform: 'YouTube (Corey Schafer)', resourceType: 'YouTube Channel', isFree: true },
      { title: 'CodeWithHarry — Python Full Course Hindi (YouTube)', url: 'https://www.youtube.com/watch?v=7wnove7K-ZQ', platform: 'YouTube (CodeWithHarry)', resourceType: 'YouTube Video', isFree: true },
      { title: 'FastAPI Official Tutorial', url: 'https://fastapi.tiangolo.com/tutorial/', platform: 'FastAPI Docs', resourceType: 'Documentation', isFree: true },
      { title: 'Official Python 3 Tutorial', url: 'https://docs.python.org/3/tutorial/', platform: 'Python.org', resourceType: 'Documentation', isFree: true },
    ],
    topics: [
      {
        topic: 'Data Types & Mutability',
        summary: 'Immutable types (int, str, tuple) cannot be modified in place and are hashable (usable as dict keys); mutable types (list, dict, set) can change.',
        youtubeTitle: 'Python Mutable vs Immutable Data Types (YouTube)',
        youtubeUrl: ytSearch('Python tuple list dict set mutable immutable'),
        docUrl: 'https://docs.python.org/3/tutorial/datastructures.html',
      },
      {
        topic: 'Decorators & Functions',
        summary: 'Decorators take a function, wrap extra behavior (logging, auth, timing), and return the enhanced callable without altering original logic.',
        youtubeTitle: 'Python Decorators Explained (YouTube)',
        youtubeUrl: ytSearch('Python decorators Corey Schafer tutorial'),
        docUrl: 'https://docs.python.org/3/glossary.html#term-decorator',
      },
      {
        topic: 'Generators & Memory',
        summary: '`yield` produces an iterator evaluating one element at a time on demand — keeping RAM usage O(1) for huge streams or files.',
        youtubeTitle: 'Python Generators & yield Keyword (YouTube)',
        youtubeUrl: ytSearch('Python generators yield Corey Schafer'),
        docUrl: 'https://docs.python.org/3/howto/functional.html#generators',
      },
      {
        topic: 'List Comprehensions & Idioms',
        summary: 'Concise readable syntax `[expr for x in iterable if condition]` replaces verbose append loops cleanly.',
        youtubeTitle: 'Python List & Dict Comprehensions (YouTube)',
        youtubeUrl: ytSearch('Python list comprehension tutorial'),
        docUrl: 'https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions',
      },
      {
        topic: 'Concurrency & GIL',
        summary: 'GIL serializes Python bytecode per process; use `asyncio`/`threading` for I/O-bound network calls, and `multiprocessing` for CPU-bound math.',
        youtubeTitle: 'Python GIL, Multiprocessing vs Threading vs AsyncIO (YouTube)',
        youtubeUrl: ytSearch('Python GIL multiprocessing vs threading vs asyncio'),
        docUrl: 'https://docs.python.org/3/library/multiprocessing.html',
      },
    ],
  },
  {
    skill: 'SQL',
    category: 'Database',
    studyStrategy:
      'Practice SELECT/WHERE/GROUP BY/HAVING first, then master INNER/LEFT/SELF JOINs, Foreign Keys, CTEs (WITH), and Window Functions (ROW_NUMBER, RANK).',
    milestoneTarget: '12–15 hours study + LeetCode Top 50 SQL Plan + SQLBolt',
    quickNotes:
      'LEFT JOIN preserves all left rows with NULLs on unmatched right rows. WHERE filters rows BEFORE grouping; HAVING filters groups AFTER GROUP BY. CTEs (`WITH`) make multi-step logic clean. Window functions (`OVER PARTITION BY`) rank rows without collapsing them.',
    resources: [
      { title: 'Apna College — SQL Complete Course Hindi (YouTube)', url: 'https://www.youtube.com/watch?v=hlGoQC332VM', platform: 'YouTube (Apna College)', resourceType: 'YouTube Video', isFree: true },
      { title: 'freeCodeCamp SQL & Relational Databases (YouTube)', url: 'https://www.youtube.com/watch?v=HXV3zeQKqGY', platform: 'YouTube (freeCodeCamp)', resourceType: 'YouTube Video', isFree: true },
      { title: 'PostgreSQL Tutorial', url: 'https://www.postgresqltutorial.com/', platform: 'PostgreSQL Tutorial', resourceType: 'Website', isFree: true },
      { title: 'LeetCode Top SQL 50 Study Plan', url: 'https://leetcode.com/studyplan/top-sql-50/', platform: 'LeetCode', resourceType: 'Practice', isFree: true },
      { title: 'SQLBolt Interactive SQL Lessons', url: 'https://sqlbolt.com/', platform: 'SQLBolt', resourceType: 'Practice', isFree: true },
    ],
    topics: [
      {
        topic: 'Joins',
        summary: 'INNER JOIN (intersection), LEFT OUTER JOIN (all left + matching right), RIGHT JOIN, FULL OUTER JOIN, and SELF JOIN.',
        youtubeTitle: 'SQL Joins INNER LEFT RIGHT FULL Explained (YouTube)',
        youtubeUrl: ytSearch('SQL Joins explained with examples'),
        docUrl: 'https://www.postgresqltutorial.com/postgresql-tutorial/postgresql-joins/',
      },
      {
        topic: 'Aggregations & Filtering',
        summary: 'Execution order: FROM -> WHERE (filters rows) -> GROUP BY -> HAVING (filters groups) -> SELECT -> ORDER BY.',
        youtubeTitle: 'SQL WHERE vs HAVING & GROUP BY (YouTube)',
        youtubeUrl: ytSearch('SQL WHERE vs HAVING GROUP BY explained'),
        docUrl: 'https://www.postgresqltutorial.com/postgresql-tutorial/postgresql-having/',
      },
      {
        topic: 'Window Functions',
        summary: 'ROW_NUMBER(), RANK(), DENSE_RANK(), LAG/LEAD OVER (PARTITION BY col ORDER BY col2) compute analytics across partitions without collapsing rows.',
        youtubeTitle: 'SQL Window Functions ROW_NUMBER RANK DENSE_RANK (YouTube)',
        youtubeUrl: ytSearch('SQL window functions ROW_NUMBER RANK PARTITION BY'),
        docUrl: 'https://www.postgresqltutorial.com/postgresql-window-function/',
      },
      {
        topic: 'Constraints & Keys',
        summary: 'PRIMARY KEY enforces unique non-null identity; FOREIGN KEY preserves referential integrity between child and parent tables.',
        youtubeTitle: 'SQL Primary Key vs Foreign Key Constraints (YouTube)',
        youtubeUrl: ytSearch('SQL primary key foreign key referential integrity'),
        docUrl: 'https://www.postgresqltutorial.com/postgresql-tutorial/postgresql-foreign-key/',
      },
      {
        topic: 'CTEs & Subqueries',
        summary: 'Common Table Expressions (`WITH cte AS (...)`) improve readability and enable recursive hierarchy queries.',
        youtubeTitle: 'SQL CTE (WITH Clause) & Subqueries Tutorial (YouTube)',
        youtubeUrl: ytSearch('SQL CTE WITH clause tutorial'),
        docUrl: 'https://www.postgresqltutorial.com/postgresql-tutorial/postgresql-cte/',
      },
    ],
  },
  {
    skill: 'Database Management',
    category: 'Database',
    studyStrategy:
      'Study Normalization (1NF–BCNF), ACID & Isolation levels, B+Tree disk indexing trade-offs, and MongoDB document schema & aggregation design.',
    milestoneTarget: '10–12 hours study + Design 2 normalized schemas + MongoDB University course',
    quickNotes:
      'ACID = Atomicity (all-or-nothing rollback), Consistency, Isolation (no dirty concurrent reads), Durability. 3NF removes transitive dependencies. B+Trees maximize fan-out per disk block to minimize I/O reads. Choose MongoDB for nested/evolving JSON schemas.',
    resources: [
      { title: 'Gate Smashers — Complete DBMS Playlist (YouTube)', url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiFAN6I8CuViBuCdJgiOkT2Y', platform: 'YouTube (Gate Smashers)', resourceType: 'YouTube Video', isFree: true },
      { title: 'CodeWithHarry / Traversy MongoDB Crash Course (YouTube)', url: 'https://www.youtube.com/watch?v=ofme2o29ngU', platform: 'YouTube (Web Dev Simplified)', resourceType: 'YouTube Video', isFree: true },
      { title: 'MongoDB University Free Courses', url: 'https://learn.mongodb.com/', platform: 'MongoDB University', resourceType: 'Course', isFree: true },
      { title: 'Use The Index, Luke — Indexing Guide', url: 'https://use-the-index-luke.com/', platform: 'Use The Index, Luke', resourceType: 'Website', isFree: true },
    ],
    topics: [
      {
        topic: 'ACID Properties',
        summary: 'Atomicity guarantees all-or-nothing commits; Consistency preserves valid invariants; Isolation separates concurrent writes; Durability survives crashes.',
        youtubeTitle: 'ACID Properties in DBMS Explained (YouTube)',
        youtubeUrl: ytSearch('ACID properties DBMS Gate Smashers'),
        docUrl: 'https://en.wikipedia.org/wiki/ACID',
      },
      {
        topic: 'Normalization',
        summary: '1NF (atomic cells) -> 2NF (no partial dependency) -> 3NF (no transitive dependency) -> BCNF reduces update/delete anomalies.',
        youtubeTitle: 'DBMS Normalization 1NF 2NF 3NF BCNF (YouTube)',
        youtubeUrl: ytSearch('Normalization in DBMS 1NF 2NF 3NF BCNF Gate Smashers'),
        docUrl: 'https://en.wikipedia.org/wiki/Database_normalization',
      },
      {
        topic: 'Indexing & B-Trees',
        summary: 'B+Trees pack hundreds of keys per disk page (shallow 3–4 height) for O(log n) range/point lookups while keeping leaf nodes linked.',
        youtubeTitle: 'B-Tree and B+Tree Indexing in DBMS (YouTube)',
        youtubeUrl: ytSearch('B tree and B+ tree indexing in DBMS explained'),
        docUrl: 'https://use-the-index-luke.com/',
      },
      {
        topic: 'NoSQL vs Relational',
        summary: 'Use SQL for strict multi-table transactions/ledger joins; use MongoDB/NoSQL for flexible nested JSON documents and horizontal scaling.',
        youtubeTitle: 'SQL vs NoSQL (MongoDB) When to Choose Which (YouTube)',
        youtubeUrl: ytSearch('SQL vs NoSQL database system design'),
        docUrl: 'https://www.mongodb.com/resources/basics/databases/nosql-explained',
      },
      {
        topic: 'Concurrency Control',
        summary: 'Locks, MVCC, and Isolation levels (Read Committed, Repeatable Read, Serializable) prevent dirty, non-repeatable, and phantom reads.',
        youtubeTitle: 'Transaction Isolation Levels & Locks in DBMS (YouTube)',
        youtubeUrl: ytSearch('Database isolation levels concurrency control'),
        docUrl: 'https://www.postgresql.org/docs/current/transaction-iso.html',
      },
    ],
  },
  {
    skill: 'Data Structures',
    category: 'Computer Science',
    studyStrategy:
      'Follow strict order: Big-O Complexity -> Hash Maps -> Linked Lists -> Stacks & Queues (BFS/DFS) -> Trees/AVL -> Heaps -> Graphs (Dijkstra).',
    milestoneTarget: '25–30 hours study + 45 Striver A2Z / NeetCode core problems',
    quickNotes:
      'HashMap lookup averages O(1). BFS uses a FIFO Queue; DFS uses LIFO Stack/recursion. Self-balancing AVL/Red-Black trees prevent O(n) skewed linked-list degradation. Min-Heap gives O(1) min peek & O(log n) insert. Dijkstra finds shortest path for non-negative edge weights.',
    resources: [
      { title: 'takeUforward (Striver) — A2Z DSA YouTube Channel', url: 'https://www.youtube.com/@takeUforward', platform: 'YouTube (Striver)', resourceType: 'YouTube Channel', isFree: true },
      { title: 'Striver A2Z DSA Sheet', url: 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/', platform: 'takeUforward', resourceType: 'Course', isFree: true },
      { title: 'NeetCode 150 Roadmap & Video Explanations', url: 'https://neetcode.io/practice', platform: 'NeetCode', resourceType: 'Practice', isFree: true },
      { title: 'VisuAlgo — Interactive DSA Visualizations', url: 'https://visualgo.net/en', platform: 'VisuAlgo', resourceType: 'Website', isFree: true },
    ],
    topics: [
      {
        topic: 'Time Complexity',
        summary: 'Evaluate worst/average Big-O growth: O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n). Hash lookups average O(1).',
        youtubeTitle: 'Big-O Time & Space Complexity (YouTube)',
        youtubeUrl: ytSearch('Time and space complexity Big O Striver'),
        docUrl: 'https://www.geeksforgeeks.org/time-complexity-and-space-complexity/',
      },
      {
        topic: 'Stacks & Queues',
        summary: 'Stack (LIFO) powers undo, expression parsing & DFS; Queue (FIFO) powers task scheduling & level-order BFS.',
        youtubeTitle: 'Stacks, Queues, BFS vs DFS Traversal (YouTube)',
        youtubeUrl: ytSearch('Stack Queue BFS DFS data structures'),
        docUrl: 'https://visualgo.net/en/dfsbfs',
      },
      {
        topic: 'Binary Search Trees & Balancing',
        summary: 'Unbalanced BSTs degrade to O(n) on sorted inputs; AVL & Red-Black trees rotate subtrees to guarantee O(log n) height.',
        youtubeTitle: 'BST, AVL Trees & Tree Rotations (YouTube)',
        youtubeUrl: ytSearch('AVL Tree rotations balanced BST tutorial'),
        docUrl: 'https://visualgo.net/en/bst',
      },
      {
        topic: 'Heaps & Priority Queues',
        summary: 'Complete binary tree stored in an array: O(1) min/max root peek, O(log n) push/pop, O(n) heapify — ideal for Top-K & Dijkstra.',
        youtubeTitle: 'Heaps & Priority Queue Masterclass (YouTube)',
        youtubeUrl: ytSearch('Heap Priority Queue DSA Striver'),
        docUrl: 'https://visualgo.net/en/heap',
      },
      {
        topic: 'Graphs & Shortest Path',
        summary: 'Master adjacency lists, BFS/DFS, Topological Sort, and Dijkstra’s min-heap shortest path for non-negative weighted graphs.',
        youtubeTitle: 'Graph Series & Dijkstra Algorithm — Striver (YouTube)',
        youtubeUrl: ytSearch('Dijkstra algorithm shortest path Striver'),
        docUrl: 'https://takeuforward.org/data-structure/dijkstras-algorithm-using-priority-queue-g-32/',
      },
    ],
  },
  {
    skill: 'Problem Solving',
    category: 'Problem Solving',
    studyStrategy:
      'Learn reusable algorithmic patterns instead of memorizing code: Hashing, Two Pointers, Sliding Window, Binary Search, and Dynamic Programming.',
    milestoneTarget: '20 hours study + 2 LeetCode problems/day for 3 weeks',
    quickNotes:
      'Hash Map trades O(n) space to reduce Two Sum from O(n^2) to O(n). Two Pointers converges in O(n) time / O(1) space on sorted arrays. Sliding Window solves contiguous subarray/substring constraints in O(n). Dynamic Programming requires Optimal Substructure + Overlapping Subproblems.',
    resources: [
      { title: 'Aditya Verma — Recursion & DP Playlist (YouTube)', url: 'https://www.youtube.com/@TheAdityaVerma', platform: 'YouTube (Aditya Verma)', resourceType: 'YouTube Channel', isFree: true },
      { title: 'NeetCode Patterns & Algorithms (YouTube)', url: 'https://www.youtube.com/@NeetCode', platform: 'YouTube (NeetCode)', resourceType: 'YouTube Channel', isFree: true },
      { title: 'LeetCode Study Plans', url: 'https://leetcode.com/explore/', platform: 'LeetCode', resourceType: 'Practice', isFree: true },
      { title: 'System Design Primer (GitHub)', url: 'https://github.com/donnemartin/system-design-primer', platform: 'GitHub', resourceType: 'Website', isFree: true },
    ],
    topics: [
      {
        topic: 'Algorithmic Optimization',
        summary: 'Identify brute-force bottlenecks and eliminate inner loops via Hashing/Sets (O(n) time, O(n) space) or Precomputation.',
        youtubeTitle: 'Two Sum & Hashing Optimization Patterns (YouTube)',
        youtubeUrl: ytSearch('LeetCode Two Sum HashMap optimization NeetCode'),
        docUrl: 'https://neetcode.io/practice',
      },
      {
        topic: 'Two Pointers Technique',
        summary: 'On sorted sequences, move left/right pointers inward to solve pair sums, palindromes, and container water in O(n) time & O(1) space.',
        youtubeTitle: 'Two Pointers Pattern Explained (YouTube)',
        youtubeUrl: ytSearch('Two pointers algorithm pattern NeetCode'),
        docUrl: 'https://www.geeksforgeeks.org/two-pointers-technique/',
      },
      {
        topic: 'Dynamic Programming',
        summary: 'Verify Optimal Substructure + Overlapping Subproblems, then solve via Top-Down Memoization or Bottom-Up Tabulation.',
        youtubeTitle: 'Dynamic Programming Playlist — Striver / Aditya Verma (YouTube)',
        youtubeUrl: ytSearch('Dynamic Programming introduction Striver Aditya Verma'),
        docUrl: 'https://takeuforward.org/dynamic-programming/striver-dp-series-dynamic-programming-problems/',
      },
      {
        topic: 'Binary Search Optimization',
        summary: 'Works on any sorted array or monotonic search space ("Binary Search on Answer") to achieve O(log n) search time.',
        youtubeTitle: 'Binary Search on Answer — Complete Guide (YouTube)',
        youtubeUrl: ytSearch('Binary search on answer pattern Striver'),
        docUrl: 'https://takeuforward.org/binary-search/binary-search-explained/',
      },
      {
        topic: 'Sliding Window Pattern',
        summary: 'Expand right pointer and shrink left pointer dynamically to solve max-sum subarray or longest unique substring in O(n).',
        youtubeTitle: 'Sliding Window Pattern Explained (YouTube)',
        youtubeUrl: ytSearch('Sliding window algorithm Aditya Verma'),
        docUrl: 'https://www.geeksforgeeks.org/window-sliding-technique/',
      },
    ],
  },
];

const getStudyCatalogMap = () => {
  const map = new Map();
  STUDY_MATERIAL_CATALOG.forEach((entry) => {
    map.set(entry.skill.toLowerCase(), entry);
  });
  return map;
};

const getTopicResourceByTopicName = (topicName = '') => {
  const needle = topicName.toLowerCase().trim();
  for (const skillEntry of STUDY_MATERIAL_CATALOG) {
    for (const t of skillEntry.topics) {
      if (t.topic.toLowerCase() === needle) {
        return { skill: skillEntry.skill, ...t };
      }
    }
  }
  return {
    skill: 'General',
    topic: topicName,
    youtubeTitle: `Watch ${topicName} Tutorial on YouTube`,
    youtubeUrl: ytSearch(`${topicName} computer science tutorial`),
    docUrl: 'https://developer.mozilla.org/',
    summary: `Review key definitions and practical examples for ${topicName}.`,
  };
};

module.exports = {
  STUDY_MATERIAL_CATALOG,
  getStudyCatalogMap,
  getTopicResourceByTopicName,
};
