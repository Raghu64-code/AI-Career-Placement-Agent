// Predefined industry roles, required skills, learning roadmaps, and interview question banks.
// All data is genuine, standard for career placement preparation, and free of filler.

export const ROLE_OPTIONS = [
  "Full Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "Java Developer",
  "Python Developer",
  "Data Analyst",
];

export const SKILL_CATEGORIES = [
  "Programming Languages",
  "Frontend Technologies",
  "Backend Technologies",
  "Databases",
  "Core Computer Science",
  "Developer Tools",
  "Cloud & DevOps",
  "Data Analytics",
];

export const ALL_SKILLS = [
  // Programming Languages
  { name: "JavaScript", category: "Programming Languages" },
  { name: "Java", category: "Programming Languages" },
  { name: "Python", category: "Programming Languages" },
  { name: "TypeScript", category: "Programming Languages" },
  { name: "C++", category: "Programming Languages" },
  { name: "C", category: "Programming Languages" },

  // Frontend Technologies
  { name: "React", category: "Frontend Technologies" },
  { name: "HTML5 & CSS3", category: "Frontend Technologies" },
  { name: "Tailwind CSS", category: "Frontend Technologies" },
  { name: "Next.js", category: "Frontend Technologies" },
  { name: "Redux", category: "Frontend Technologies" },

  // Backend Technologies
  { name: "Node.js", category: "Backend Technologies" },
  { name: "Express.js", category: "Backend Technologies" },
  { name: "Spring Boot", category: "Backend Technologies" },
  { name: "Django", category: "Backend Technologies" },
  { name: "FastAPI", category: "Backend Technologies" },

  // Databases
  { name: "SQL", category: "Databases" },
  { name: "MongoDB", category: "Databases" },
  { name: "PostgreSQL", category: "Databases" },
  { name: "MySQL", category: "Databases" },
  { name: "Redis", category: "Databases" },

  // Core Computer Science
  { name: "Data Structures & Algorithms", category: "Core Computer Science" },
  { name: "DBMS", category: "Core Computer Science" },
  { name: "Operating Systems", category: "Core Computer Science" },
  { name: "Computer Networks", category: "Core Computer Science" },
  { name: "Object-Oriented Programming", category: "Core Computer Science" },
  { name: "System Design Basics", category: "Core Computer Science" },

  // Developer Tools
  { name: "Git & GitHub", category: "Developer Tools" },
  { name: "REST APIs", category: "Developer Tools" },
  { name: "Postman", category: "Developer Tools" },
  { name: "Linux / Bash", category: "Developer Tools" },
  { name: "Docker", category: "Developer Tools" },

  // Cloud & DevOps
  { name: "AWS Basics", category: "Cloud & DevOps" },
  { name: "CI/CD Pipelines", category: "Cloud & DevOps" },

  // Data Analytics
  { name: "Pandas & NumPy", category: "Data Analytics" },
  { name: "Power BI", category: "Data Analytics" },
  { name: "Tableau", category: "Data Analytics" },
  { name: "Excel for Analytics", category: "Data Analytics" },
];

export const ROLE_DATA = {
  "Full Stack Developer": {
    description: "Builds both client-side and server-side software, managing user interfaces, APIs, and databases.",
    requiredSkills: [
      "JavaScript",
      "React",
      "HTML5 & CSS3",
      "Node.js",
      "Express.js",
      "SQL",
      "MongoDB",
      "REST APIs",
      "Git & GitHub",
      "Data Structures & Algorithms",
      "Object-Oriented Programming",
    ],
    roadmap: [
      {
        id: "fs-1",
        step: "PHASE 1",
        title: "Web & Programming Fundamentals",
        description: "Master modern JavaScript (ES6+), semantic HTML5, CSS responsive layouts, and basic algorithmic problem solving.",
        tasks: [
          {
            id: "fs-t1",
            title: "Master Modern JavaScript (ES6+, Promises, Async/Await)",
            description: "Deepen understanding of event loops, closures, and async patterns.",
            relatedSkill: "JavaScript",
            priority: "High",
            resource: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
          },
          {
            id: "fs-t2",
            title: "Practice Array & String Algorithms",
            description: "Solve 20 high-frequency two-pointer, sliding window, and hashing problems.",
            relatedSkill: "Data Structures & Algorithms",
            priority: "High",
            resource: "https://leetcode.com/explore/",
          },
          {
            id: "fs-t3",
            title: "Build Responsive Layouts with Flexbox & Grid",
            description: "Create accessible, responsive web page components across mobile and desktop viewports.",
            relatedSkill: "HTML5 & CSS3",
            priority: "Medium",
            resource: "https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout",
          },
        ],
      },
      {
        id: "fs-2",
        step: "PHASE 2",
        title: "Frontend Mastery with React",
        description: "Develop scalable single-page applications using functional components, hooks, and clean state flows.",
        tasks: [
          {
            id: "fs-t4",
            title: "Master React Hooks (useState, useEffect, useMemo)",
            description: "Build modular UIs with controlled forms, state lifecycles, and performance memoization.",
            relatedSkill: "React",
            priority: "High",
            resource: "https://react.dev/learn",
          },
          {
            id: "fs-t5",
            title: "Client-Side Routing & HTTP Data Fetching",
            description: "Implement multi-view applications with clean API error handling and loading indicators.",
            relatedSkill: "REST APIs",
            priority: "High",
            resource: "https://react.dev/learn/synchronizing-with-effects",
          },
        ],
      },
      {
        id: "fs-3",
        step: "PHASE 3",
        title: "Backend Services & Databases",
        description: "Develop secure RESTful services using Node.js and Express, connected to relational and document databases.",
        tasks: [
          {
            id: "fs-t6",
            title: "Build RESTful APIs with Express & Middleware",
            description: "Design modular controllers, request validation, and centralized error handling.",
            relatedSkill: "Express.js",
            priority: "High",
            resource: "https://expressjs.com/en/guide/routing.html",
          },
          {
            id: "fs-t7",
            title: "Database Modeling with MongoDB & SQL",
            description: "Implement normalized schemas, queries, joins, and indexing for optimal retrieval.",
            relatedSkill: "SQL",
            priority: "High",
            resource: "https://www.postgresql.org/docs/",
          },
          {
            id: "fs-t8",
            title: "Stateless JWT Authentication & Security",
            description: "Implement secure password hashing with bcrypt, token verification, and route protection.",
            relatedSkill: "Node.js",
            priority: "High",
            resource: "https://jwt.io/introduction",
          },
        ],
      },
      {
        id: "fs-4",
        step: "PHASE 4",
        title: "Full-Stack Project Capstone",
        description: "Architect and build an end-to-end full stack application showcasing database integration and clean UI.",
        tasks: [
          {
            id: "fs-t9",
            title: "Develop an End-to-End MERN / PERN Application",
            description: "Connect responsive React UI with Express backend, JWT auth, and persistent database storage.",
            relatedSkill: "Full Stack",
            priority: "High",
            resource: "https://github.com/",
          },
          {
            id: "fs-t10",
            title: "Deploy Full-Stack Project on Cloud Platforms",
            description: "Configure environment variables, production builds, and deploy live publicly accessible URLs.",
            relatedSkill: "Developer Tools",
            priority: "Medium",
            resource: "https://render.com/docs",
          },
        ],
      },
      {
        id: "fs-5",
        step: "PHASE 5",
        title: "Interview & Placement Preparation",
        description: "Consolidate core computer science knowledge and practice technical interview rounds.",
        tasks: [
          {
            id: "fs-t11",
            title: "Revise DBMS, Operating Systems, and Networks",
            description: "Review ACID properties, normalization, processes vs threads, and TCP/IP fundamentals.",
            relatedSkill: "Core Computer Science",
            priority: "High",
            resource: "https://www.geeksforgeeks.org/dbms/",
          },
          {
            id: "fs-t12",
            title: "Practice Full-Stack System Design & Behavioral Questions",
            description: "Prepare project walk-throughs, architectural trade-offs, and HR scenario answers.",
            relatedSkill: "Object-Oriented Programming",
            priority: "High",
            resource: "https://github.com/donnemartin/system-design-primer",
          },
        ],
      },
    ],
  },

  "Frontend Developer": {
    description: "Specializes in building responsive, intuitive, and high-performance client-side web applications.",
    requiredSkills: [
      "JavaScript",
      "TypeScript",
      "React",
      "HTML5 & CSS3",
      "REST APIs",
      "Git & GitHub",
      "Data Structures & Algorithms",
    ],
    roadmap: [
      {
        id: "fe-1",
        step: "PHASE 1",
        title: "HTML5, CSS3 & Responsive Architecture",
        description: "Master modern layout techniques, responsive breakpoints, accessibility, and CSS box models.",
        tasks: [
          {
            id: "fe-t1",
            title: "Master Flexbox, CSS Grid, and Media Queries",
            description: "Build clean fluid layouts that adapt across mobile, tablet, and desktop viewports.",
            relatedSkill: "HTML5 & CSS3",
            priority: "High",
            resource: "https://developer.mozilla.org/en-US/docs/Learn/CSS",
          },
        ],
      },
      {
        id: "fe-2",
        step: "PHASE 2",
        title: "Modern JavaScript & TypeScript Deep Dive",
        description: "Understand asynchronous programming, event loop mechanics, closures, and static typing.",
        tasks: [
          {
            id: "fe-t2",
            title: "Master JS Event Loop, Promises, and Microtasks",
            description: "Learn how the browser runtime executes asynchronous call stacks and event queues.",
            relatedSkill: "JavaScript",
            priority: "High",
            resource: "https://javascript.info/event-loop",
          },
          {
            id: "fe-t3",
            title: "Add TypeScript Basics to Web Components",
            description: "Define strict interfaces, types, and generic props for robust frontend components.",
            relatedSkill: "TypeScript",
            priority: "Medium",
            resource: "https://www.typescriptlang.org/docs/",
          },
        ],
      },
      {
        id: "fe-3",
        step: "PHASE 3",
        title: "React Component Architecture",
        description: "Build scalable web applications with reusable hooks, performance optimization, and context patterns.",
        tasks: [
          {
            id: "fe-t4",
            title: "Custom React Hooks & Performance Memoization",
            description: "Optimize re-renders using useMemo, useCallback, and custom abstraction hooks.",
            relatedSkill: "React",
            priority: "High",
            resource: "https://react.dev/reference/react",
          },
        ],
      },
      {
        id: "fe-4",
        step: "PHASE 4",
        title: "Production Frontend Applications",
        description: "Develop interactive multi-page web applications with live API integration and state management.",
        tasks: [
          {
            id: "fe-t5",
            title: "Build a Real-World Interactive Dashboard Application",
            description: "Implement filters, client search, pagination, and persistent storage.",
            relatedSkill: "React",
            priority: "High",
            resource: "https://github.com/",
          },
        ],
      },
      {
        id: "fe-5",
        step: "PHASE 5",
        title: "Frontend Technical Interview Rounds",
        description: "Practice machine coding challenges, DOM questions, and browser performance optimization.",
        tasks: [
          {
            id: "fe-t6",
            title: "Practice Machine Coding & UI Whiteboarding",
            description: "Build interactive widgets (autocomplete, modals, debounce) within 45-minute timed sessions.",
            relatedSkill: "JavaScript",
            priority: "High",
            resource: "https://bigfrontend.dev/",
          },
        ],
      },
    ],
  },

  "Backend Developer": {
    description: "Architects server-side business logic, database schemas, REST APIs, and microservices.",
    requiredSkills: [
      "Node.js",
      "Express.js",
      "SQL",
      "MongoDB",
      "REST APIs",
      "Data Structures & Algorithms",
      "DBMS",
      "Operating Systems",
      "Git & GitHub",
    ],
    roadmap: [
      {
        id: "be-1",
        step: "PHASE 1",
        title: "Algorithmic Foundations & Core CS",
        description: "Strengthen algorithmic problem solving, time complexity analysis, and operating system principles.",
        tasks: [
          {
            id: "be-t1",
            title: "Solve Core DSA Problems (Trees, Graphs, HashMaps)",
            description: "Master foundational traversal algorithms and Big-O computational analysis.",
            relatedSkill: "Data Structures & Algorithms",
            priority: "High",
            resource: "https://leetcode.com/",
          },
        ],
      },
      {
        id: "be-2",
        step: "PHASE 2",
        title: "Backend Frameworks & HTTP Routing",
        description: "Build robust HTTP services with middleware pipelines, request validation, and error boundaries.",
        tasks: [
          {
            id: "be-t2",
            title: "Design REST APIs with Express and Node.js",
            description: "Implement clean controller-service architecture with consistent status code responses.",
            relatedSkill: "Express.js",
            priority: "High",
            resource: "https://nodejs.org/en/docs",
          },
        ],
      },
      {
        id: "be-3",
        step: "PHASE 3",
        title: "Database Architecture & Optimization",
        description: "Design relational schemas and NoSQL collections with indexes, transactions, and normalization.",
        tasks: [
          {
            id: "be-t3",
            title: "Advanced SQL Queries, Indexes, and ACID Transactions",
            description: "Write subqueries, joins, and optimize query execution plans.",
            relatedSkill: "SQL",
            priority: "High",
            resource: "https://use-the-index-luke.com/",
          },
        ],
      },
      {
        id: "be-4",
        step: "PHASE 4",
        title: "Authentication & Security Best Practices",
        description: "Implement industry-standard authentication, rate-limiting, CORS, and data sanitization.",
        tasks: [
          {
            id: "be-t4",
            title: "Secure API Endpoints with JWT & Rate Limiting",
            description: "Prevent brute force, sanitize SQL/NoSQL inputs, and protect private routes.",
            relatedSkill: "Node.js",
            priority: "High",
            resource: "https://cheatsheetseries.owasp.org/",
          },
        ],
      },
      {
        id: "be-5",
        step: "PHASE 5",
        title: "System Design Basics & Backend Placement Viva",
        description: "Learn caching concepts, load balancing, and revise backend viva questions.",
        tasks: [
          {
            id: "be-t5",
            title: "Revise System Architecture, Caching & Database Sharding",
            description: "Prepare answers on horizontal vs vertical scaling, Redis caching, and microservices.",
            relatedSkill: "Core Computer Science",
            priority: "High",
            resource: "https://github.com/donnemartin/system-design-primer",
          },
        ],
      },
    ],
  },

  "Java Developer": {
    description: "Develops enterprise-grade backend services, microservices, and applications using Java and Spring Boot.",
    requiredSkills: [
      "Java",
      "Spring Boot",
      "SQL",
      "REST APIs",
      "Data Structures & Algorithms",
      "DBMS",
      "Object-Oriented Programming",
      "Git & GitHub",
    ],
    roadmap: [
      {
        id: "jv-1",
        step: "PHASE 1",
        title: "Core Java & OOP Principles",
        description: "Solidify OOP concepts: Inheritance, Polymorphism, Abstraction, Encapsulation, and Java Memory Model.",
        tasks: [
          {
            id: "jv-t1",
            title: "Master Java Collections Framework & Generics",
            description: "Understand ArrayList, LinkedList, HashMap, TreeMap, and their internal implementations.",
            relatedSkill: "Java",
            priority: "High",
            resource: "https://docs.oracle.com/javase/tutorial/collections/",
          },
        ],
      },
      {
        id: "jv-2",
        step: "PHASE 2",
        title: "Advanced Java & Multithreading",
        description: "Learn thread synchronization, concurrency utilities, and database connectivity with JDBC.",
        tasks: [
          {
            id: "jv-t2",
            title: "Java Multithreading & Synchronization",
            description: "Work with Runnable, Thread pools, ExecutorService, and race condition prevention.",
            relatedSkill: "Java",
            priority: "High",
            resource: "https://docs.oracle.com/javase/tutorial/essential/concurrency/",
          },
        ],
      },
      {
        id: "jv-3",
        step: "PHASE 3",
        title: "Spring Boot & REST Microservices",
        description: "Build enterprise web services using Spring Boot, Spring Data JPA, and Maven.",
        tasks: [
          {
            id: "jv-t3",
            title: "Build RESTful APIs with Spring Boot & Hibernate",
            description: "Implement dependency injection, @RestController, and JPA entity relationships.",
            relatedSkill: "Spring Boot",
            priority: "High",
            resource: "https://spring.io/guides",
          },
        ],
      },
      {
        id: "jv-4",
        step: "PHASE 4",
        title: "Enterprise Project Implementation",
        description: "Develop a complete production-style Java application with database persistence and unit tests.",
        tasks: [
          {
            id: "jv-t4",
            title: "Build and Deploy a Spring Boot Enterprise Application",
            description: "Implement CRUD operations, DTO pattern, custom exceptions, and MySQL connection.",
            relatedSkill: "Spring Boot",
            priority: "High",
            resource: "https://github.com/",
          },
        ],
      },
      {
        id: "jv-5",
        step: "PHASE 5",
        title: "Java Placement Drive Technical Rounds",
        description: "Revise high-frequency Java placement questions and interview topics.",
        tasks: [
          {
            id: "jv-t5",
            title: "Revise Java Memory Management & Garbage Collection",
            description: "Review JVM heap, stack, metaspace, GC generations, and String pool questions.",
            relatedSkill: "Java",
            priority: "High",
            resource: "https://www.geeksforgeeks.org/java/",
          },
        ],
      },
    ],
  },

  "Python Developer": {
    description: "Builds web backends, automation scripts, and data-driven solutions using Python and frameworks.",
    requiredSkills: [
      "Python",
      "Django",
      "SQL",
      "REST APIs",
      "Data Structures & Algorithms",
      "Git & GitHub",
      "Object-Oriented Programming",
    ],
    roadmap: [
      {
        id: "py-1",
        step: "PHASE 1",
        title: "Python Foundations & Problem Solving",
        description: "Master Python syntax, built-in data structures, list comprehensions, and OOPs.",
        tasks: [
          {
            id: "py-t1",
            title: "Master Python Data Structures, Generators & Decorators",
            description: "Learn functional and object-oriented idioms in modern Python 3.",
            relatedSkill: "Python",
            priority: "High",
            resource: "https://docs.python.org/3/tutorial/",
          },
        ],
      },
      {
        id: "py-2",
        step: "PHASE 2",
        title: "Backend Development with Django / FastAPI",
        description: "Build web servers, handle routing, ORM models, and RESTful APIs.",
        tasks: [
          {
            id: "py-t2",
            title: "Develop REST APIs with Django REST Framework or FastAPI",
            description: "Build serializers, models, request schemas, and automatic API documentation.",
            relatedSkill: "Django",
            priority: "High",
            resource: "https://www.django-rest-framework.org/",
          },
        ],
      },
      {
        id: "py-3",
        step: "PHASE 3",
        title: "Database Integration & Automation",
        description: "Work with relational databases, ORM migrations, and web scraping or automation utilities.",
        tasks: [
          {
            id: "py-t3",
            title: "Work with Database ORM, Migrations, and Raw SQL",
            description: "Perform efficient filtering, indexing, and transactional operations with Python ORMs.",
            relatedSkill: "SQL",
            priority: "High",
            resource: "https://docs.djangoproject.com/en/stable/topics/db/",
          },
        ],
      },
      {
        id: "py-4",
        step: "PHASE 4",
        title: "Python Capstone Application",
        description: "Build and deploy a full-featured Python web service with authentication and external API consumption.",
        tasks: [
          {
            id: "py-t4",
            title: "Deploy a Live Python Web Project on GitHub & Cloud",
            description: "Containerize or deploy a working web service with automated tests.",
            relatedSkill: "Python",
            priority: "High",
            resource: "https://github.com/",
          },
        ],
      },
      {
        id: "py-5",
        step: "PHASE 5",
        title: "Python Placement Interview Preparation",
        description: "Revise Python runtime mechanics, GIL (Global Interpreter Lock), and algorithmic problem solving.",
        tasks: [
          {
            id: "py-t5",
            title: "Revise Python Memory Model, GIL, and Viva Questions",
            description: "Understand reference counting, generational cycle detection, and concurrency in Python.",
            relatedSkill: "Python",
            priority: "High",
            resource: "https://realpython.com/",
          },
        ],
      },
    ],
  },

  "Data Analyst": {
    description: "Transforms raw data into actionable business intelligence through analysis, SQL, and interactive dashboards.",
    requiredSkills: [
      "SQL",
      "Python",
      "Pandas & NumPy",
      "Power BI",
      "Excel for Analytics",
      "DBMS",
      "Git & GitHub",
    ],
    roadmap: [
      {
        id: "da-1",
        step: "PHASE 1",
        title: "Advanced SQL & Database Querying",
        description: "Learn complex SQL queries, aggregations, window functions, and analytical extractions.",
        tasks: [
          {
            id: "da-t1",
            title: "Master Analytical SQL (Window Functions, CTEs, Aggregates)",
            description: "Solve complex reporting queries using RANK, DENSE_RANK, and cumulative metrics.",
            relatedSkill: "SQL",
            priority: "High",
            resource: "https://mode.com/sql-tutorial/",
          },
        ],
      },
      {
        id: "da-2",
        step: "PHASE 2",
        title: "Exploratory Data Analysis with Python",
        description: "Clean missing data, compute statistical distributions, and manipulate DataFrames with Pandas.",
        tasks: [
          {
            id: "da-t2",
            title: "Data Cleaning & Manipulation with Pandas & NumPy",
            description: "Handle missing values, date parsing, group-by operations, and multi-index DataFrames.",
            relatedSkill: "Pandas & NumPy",
            priority: "High",
            resource: "https://pandas.pydata.org/docs/user_guide/index.html",
          },
        ],
      },
      {
        id: "da-3",
        step: "PHASE 3",
        title: "Business Intelligence & Visual Storytelling",
        description: "Design interactive executive dashboards with Power BI or Tableau to communicate insights.",
        tasks: [
          {
            id: "da-t3",
            title: "Build Executive Dashboards in Power BI / Tableau",
            description: "Model data relationships, create DAX measures, and publish interactive reports.",
            relatedSkill: "Power BI",
            priority: "High",
            resource: "https://learn.microsoft.com/en-us/power-bi/",
          },
        ],
      },
      {
        id: "da-4",
        step: "PHASE 4",
        title: "End-to-End Analytics Case Study",
        description: "Conduct a comprehensive exploratory data analysis project and publish findings on GitHub.",
        tasks: [
          {
            id: "da-t4",
            title: "Publish a Complete Analytics Case Study with Insights",
            description: "Document business problem, data cleansing methodology, hypotheses, and conclusions.",
            relatedSkill: "Data Analytics",
            priority: "High",
            resource: "https://github.com/",
          },
        ],
      },
      {
        id: "da-5",
        step: "PHASE 5",
        title: "Data Placement Interview Preparation",
        description: "Prepare for SQL whiteboard rounds, business case questions, and metrics interpretation.",
        tasks: [
          {
            id: "da-t5",
            title: "Practice Business Case Studies & SQL Interview Challenges",
            description: "Review A/B testing basics, business metrics (churn, retention), and join edge cases.",
            relatedSkill: "SQL",
            priority: "High",
            resource: "https://www.stratascratch.com/",
          },
        ],
      },
    ],
  },
};

export const INTERVIEW_QUESTIONS = {
  "Java": [
    {
      id: "jv-q1",
      topic: "Java",
      difficulty: "Beginner",
      relevantRoles: ["Java Developer", "Backend Developer", "Full Stack Developer"],
      q: "What are the four pillars of Object-Oriented Programming (OOP) in Java?",
      a: "The four pillars are: 1. Encapsulation (bundling data and methods into a single class and restricting direct access via access modifiers), 2. Abstraction (hiding complex internal implementation details and exposing only essential interfaces via abstract classes and interfaces), 3. Inheritance (enabling a subclass to inherit fields and methods from a superclass), 4. Polymorphism (allowing one interface or method to have multiple implementations via method overloading and overriding).",
    },
    {
      id: "jv-q2",
      topic: "Java",
      difficulty: "Intermediate",
      relevantRoles: ["Java Developer", "Backend Developer"],
      q: "What is the difference between String, StringBuilder, and StringBuffer?",
      a: "String is immutable in Java (stored in the String Constant Pool). Any modification creates a new String object. StringBuffer is mutable and thread-safe (its methods are synchronized, making it safe for concurrent multi-threaded usage but slower). StringBuilder is mutable but NOT synchronized (thread-unsafe), which makes it significantly faster and the recommended choice for single-threaded string manipulations.",
    },
    {
      id: "jv-q3",
      topic: "Java",
      difficulty: "Advanced",
      relevantRoles: ["Java Developer", "Backend Developer"],
      q: "Explain how HashMap works internally in Java.",
      a: "A HashMap uses an array of Node buckets (Node<K,V>[]). When put(key, value) is called, it computes key.hashCode(), passes it through a hash spreading function, and calculates the index `hash & (n-1)`. If a collision occurs, entries are chained as a singly linked list. Since Java 8, when the number of nodes in a bucket exceeds the threshold (TREEIFY_THRESHOLD = 8) and array capacity is at least 64, the linked list is converted into a balanced Red-Black Tree, improving lookup from O(n) to O(log n).",
    },
  ],

  "Python": [
    {
      id: "py-q1",
      topic: "Python",
      difficulty: "Beginner",
      relevantRoles: ["Python Developer", "Data Analyst", "Backend Developer"],
      q: "What are the key differences between a Python list and a tuple?",
      a: "Lists are mutable (elements can be added, appended, removed, or modified in place) and defined with square brackets `[]`. Tuples are immutable (cannot be changed after creation) and defined with parentheses `()`. Because tuples are immutable, Python allocates a single fixed block of memory, making them faster and eligible to be used as dictionary keys if their contents are hashable.",
    },
    {
      id: "py-q2",
      topic: "Python",
      difficulty: "Intermediate",
      relevantRoles: ["Python Developer", "Backend Developer"],
      q: "What is the Global Interpreter Lock (GIL) in CPython?",
      a: "The Global Interpreter Lock (GIL) is a mutex used by the default CPython implementation to prevent multiple native operating system threads from executing Python bytecode simultaneously. It exists because CPython's memory management is not thread-safe (relies on reference counting). For CPU-bound tasks, multithreading does not achieve true multi-core parallelism; developers use multiprocessing or asynchronous event loops instead.",
    },
  ],

  "JavaScript": [
    {
      id: "js-q1",
      topic: "JavaScript",
      difficulty: "Beginner",
      relevantRoles: ["Frontend Developer", "Full Stack Developer"],
      q: "Explain the difference between let, const, and var in modern JavaScript.",
      a: "1. `var` is function-scoped (or globally scoped), can be re-declared, and is hoisted to the top with an initial value of undefined. 2. `let` is block-scoped, cannot be re-declared in the same scope, and is in a 'Temporal Dead Zone' (TDZ) from the start of the block until initialized. 3. `const` is block-scoped, cannot be re-declared or re-assigned, and must be initialized at declaration.",
    },
    {
      id: "js-q2",
      topic: "JavaScript",
      difficulty: "Intermediate",
      relevantRoles: ["Frontend Developer", "Full Stack Developer"],
      q: "What is a Closure in JavaScript and what is a practical use case?",
      a: "A closure is the combination of a function bundled together with references to its surrounding lexical environment. In JavaScript, every inner function has access to the outer function's scope even after the outer function has finished executing. Practical use cases include data privacy (emulating private variables), function currying, and memoization.",
    },
  ],

  "React": [
    {
      id: "rc-q1",
      topic: "React",
      difficulty: "Beginner",
      relevantRoles: ["Frontend Developer", "Full Stack Developer"],
      q: "What is the Virtual DOM and how does React reconcile changes?",
      a: "The Virtual DOM is a lightweight, in-memory JavaScript representation of the real browser DOM. When state changes in a component, React generates a new Virtual DOM tree, diffs it against the previous snapshot using its heuristic O(n) reconciliation algorithm, and calculates the minimal set of DOM operations required. It then batches and applies these changes to the real DOM, preventing costly layout reflows.",
    },
    {
      id: "rc-q2",
      topic: "React",
      difficulty: "Intermediate",
      relevantRoles: ["Frontend Developer", "Full Stack Developer"],
      q: "What are the rules of React Hooks and why do they exist?",
      a: "1. Only call hooks at the top level of function components (never inside loops, conditions, or nested functions). 2. Only call hooks from React function components or custom hooks. These rules exist because React relies on the exact invocation order of hooks during successive renders to maintain component state pointers correctly.",
    },
  ],

  "Data Structures and Algorithms": [
    {
      id: "dsa-q1",
      topic: "Data Structures and Algorithms",
      difficulty: "Beginner",
      relevantRoles: ["Full Stack Developer", "Backend Developer", "Java Developer", "Python Developer"],
      q: "What is the difference between an Array and a Linked List?",
      a: "An Array stores elements in contiguous memory locations, providing O(1) constant-time access via an index, but has fixed sizing and requires expensive O(n) shifts for insertions/deletions in the middle. A Linked List stores nodes scattered dynamically in memory connected via pointers; insertions and deletions at known pointer locations take O(1) time, but random access requires O(n) sequential traversal.",
    },
    {
      id: "dsa-q2",
      topic: "Data Structures and Algorithms",
      difficulty: "Intermediate",
      relevantRoles: ["Full Stack Developer", "Backend Developer", "Java Developer", "Python Developer"],
      q: "Explain Time and Space Complexity of MergeSort versus QuickSort.",
      a: "MergeSort guarantees O(n log n) time complexity in all cases (worst, average, and best). However, it requires auxiliary memory O(n) for merging arrays. QuickSort has an average time complexity of O(n log n), but can degrade to O(n^2) in the worst case (e.g. sorted input with poor pivot selection). QuickSort operates in place, requiring only O(log n) stack space for recursion.",
    },
  ],

  "DBMS": [
    {
      id: "db-q1",
      topic: "DBMS",
      difficulty: "Beginner",
      relevantRoles: ["Backend Developer", "Full Stack Developer", "Java Developer", "Data Analyst"],
      q: "What are the ACID properties in database transaction management?",
      a: "1. Atomicity: Every transaction is treated as a single unit—either all operations succeed, or none do (rollback). 2. Consistency: A transaction must transition the database from one valid state to another, satisfying all constraints. 3. Isolation: Concurrent transactions execute independently without mutual interference. 4. Durability: Once committed, transaction results are permanent even in the event of an abrupt system power loss.",
    },
    {
      id: "db-q2",
      topic: "DBMS",
      difficulty: "Intermediate",
      relevantRoles: ["Backend Developer", "Full Stack Developer", "Data Analyst"],
      q: "What is the difference between Clustered and Non-Clustered Indexes?",
      a: "A Clustered Index determines the physical order of data rows in the table. Because physical rows can only be sorted in one order, there can only be one clustered index per table (typically the Primary Key). A Non-Clustered Index creates a separate structure (like a B-Tree) that contains sorted key values with pointers back to the actual data rows. A table can have multiple non-clustered indexes.",
    },
  ],

  "SQL": [
    {
      id: "sql-q1",
      topic: "SQL",
      difficulty: "Beginner",
      relevantRoles: ["Data Analyst", "Backend Developer", "Full Stack Developer"],
      q: "What is the difference between WHERE and HAVING in SQL?",
      a: "`WHERE` is used to filter individual rows before any grouping operation (`GROUP BY`) takes place, and cannot be used with aggregate functions (like SUM, AVG). `HAVING` filters aggregated groups after `GROUP BY` has been performed and operates directly on aggregate values.",
    },
    {
      id: "sql-q2",
      topic: "SQL",
      difficulty: "Intermediate",
      relevantRoles: ["Data Analyst", "Backend Developer"],
      q: "Explain SQL Window Functions and the difference between RANK() and DENSE_RANK().",
      a: "Window functions perform calculations across a set of table rows related to the current row without collapsing them into a single row like `GROUP BY`. `RANK()` assigns identical ranks to duplicate values and skips the subsequent ranking numbers (e.g. 1, 2, 2, 4). `DENSE_RANK()` also assigns identical ranks to duplicates but does NOT leave gaps in the rank sequence (e.g. 1, 2, 2, 3).",
    },
  ],

  "Operating Systems": [
    {
      id: "os-q1",
      topic: "Operating Systems",
      difficulty: "Beginner",
      relevantRoles: ["Backend Developer", "Full Stack Developer", "Java Developer"],
      q: "What is the difference between a Process and a Thread?",
      a: "A Process is an executing instance of an application that has its own independent address space, registers, file descriptors, and memory. A Thread is a lightweight execution path within a process. Multiple threads of the same process share the same memory space, code section, and data section, allowing fast inter-thread communication and lower context-switching overhead.",
    },
    {
      id: "os-q2",
      topic: "Operating Systems",
      difficulty: "Intermediate",
      relevantRoles: ["Backend Developer", "Java Developer"],
      q: "What is Deadlock and what are the four necessary Coffman conditions?",
      a: "A Deadlock is a state where a set of processes are blocked because each is holding a resource and waiting for another resource held by another process. The four conditions that must occur simultaneously are: 1. Mutual Exclusion (non-shareable resources), 2. Hold and Wait (holding a resource while requesting another), 3. No Preemption (resources cannot be forcibly taken), 4. Circular Wait (a circular chain of waiting processes exists).",
    },
  ],

  "Computer Networks": [
    {
      id: "cn-q1",
      topic: "Computer Networks",
      difficulty: "Beginner",
      relevantRoles: ["Backend Developer", "Full Stack Developer"],
      q: "What is the difference between TCP and UDP?",
      a: "TCP (Transmission Control Protocol) is connection-oriented, reliable, guarantees packet delivery and ordering via sequence numbers, acknowledgements, and a 3-way handshake (used for HTTP/HTTPS, SSH, email). UDP (User Datagram Protocol) is connectionless, lightweight, and does not guarantee delivery or packet order, offering minimal latency (used for live streaming, DNS, VoIP, and gaming).",
    },
  ],

  "Object-Oriented Programming": [
    {
      id: "oop-q1",
      topic: "Object-Oriented Programming",
      difficulty: "Beginner",
      relevantRoles: ["Java Developer", "Python Developer", "Full Stack Developer"],
      q: "What is the difference between Method Overloading and Method Overriding?",
      a: "Method Overloading (Compile-time Polymorphism) occurs within the same class when multiple methods share the same name but differ in parameter count, type, or order. Method Overriding (Run-time Polymorphism) occurs when a subclass provides its own specific implementation of a method that is already defined in its superclass, keeping the identical method signature and return type.",
    },
  ],

  "HR Interview": [
    {
      id: "hr-q1",
      topic: "HR Interview",
      difficulty: "Beginner",
      relevantRoles: ["All Roles"],
      q: "Tell me about yourself and your career focus.",
      a: "Use the Present-Past-Future structure: 1. Present: Introduce your name, academic degree, and current core technical focus. 2. Past: Highlight your software engineering foundations and practical problem-solving experience gained through coursework and projects. 3. Practical: Discuss 1-2 major technical applications you designed, detailing the architecture, database, and technologies used. 4. Future: Articulate your enthusiasm for the target role and how your skills align with the organization's technical goals.",
    },
    {
      id: "hr-q2",
      topic: "HR Interview",
      difficulty: "Intermediate",
      relevantRoles: ["All Roles"],
      q: "Describe a complex technical bug you encountered and how you resolved it.",
      a: "Use the STAR framework: 1. Situation: Describe the project and feature context. 2. Task: Explain the expected behavior versus the defect (e.g. state synchronization race condition or database indexing bottleneck). 3. Action: Detail your systematic debugging approach (inspecting network tabs, reviewing logs, testing edge cases). 4. Result: Share the fix, the verified resolution, and what defensive programming habits you adopted as a takeaway.",
    },
  ],
};
