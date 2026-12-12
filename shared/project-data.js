/* =========================
   Shared Project Data
   ========================= */

/* Project Details (fields follow the page order) */
window.portfolioProjects = [
  {
    // Cabinet
    id: 'mosaic',
    // Filters
    groups: ['web', 'security'],
    // Project Switcher
    shortTitle: 'Mosaic',
    // Hero
    title: 'Mosaic',
    type: 'Full-Stack',
    featured: true,
    team: 'group',
    summary: 'Secure Data Sharing Platform for Collaborative Research · Final Year Capstone Project.',
    // Buttons
    liveDemo: 'https://app.mosaic-fyp.com/',
    github: 'https://github.com/fyp-26-s3-07/secure-data-sharing-platform',
    documentation: '',
    // Project Record
    date: 'July 2026 - November 2026',
    focus: 'Secure collaborative research',
    // Overview
    description: 'A secure research collaboration platform designed for controlled data sharing and privacy protection. Collaborated in a 5-member team to design and implement the system.',
    tech: {
      frontend: ['React', 'TypeScript'],
      backend: ['Python', 'FastAPI', 'PostgreSQL', 'SQLAlchemy', 'scikit-learn', 'liboqs', 'Argon2', 'PyOTP'],
      tools: ['Vite', 'Docker', 'Supabase', 'Cloudflare Pages', 'Resend', 'pytest', 'GitHub Actions CI/CD'],
    },
    // Demo
    hasDemo: true,
    videoDemo: '',
    demoImages: [
      'assets/previews/Mosaic-Preview1.png',
      'assets/previews/Mosaic-Preview2.png',
      'assets/previews/Mosaic-Preview3.png',
      'assets/previews/Mosaic-Preview4.png',
    ],
    // Story
    storyTitle: '',
    story: '',
  },

  {
    // Cabinet
    id: 'honeypot',
    // Filters
    groups: ['security'],
    // Project Switcher
    shortTitle: 'Honeypot',
    // Hero
    title: 'Honeypot Simulation',
    type: 'Cybersecurity',
    featured: false,
    team: 'solo',
    summary: 'Simulated honeypot environment using Cowrie.',
    // Buttons
    liveDemo: '',
    github: 'https://github.com/Asorajx/honeypot-simulation',
    documentation: 'https://github.com/Asorajx/honeypot-simulation/blob/main/P01-honeypot-simulation.pdf',
    // Project Record
    date: 'August 2026',
    focus: 'SSH attack analysis',
    // Overview
    description: 'A cybersecurity project using a honeypot server to capture, monitor, and analyse malicious SSH access attempts.',
    tech: {
      frontend: [],
      backend: [],
      tools: ['Cowrie', 'Hydra', 'Ubuntu 22.04', 'Kali Linux', 'Oracle VirtualBox'],
    },
    // Demo
    hasDemo: false,
    videoDemo: '',
    // Story
    storyTitle: 'Why this project',
    story: 'I wanted to learn more about how honeypots work, so I decided to try setting one up myself. I deployed a honeypot server to capture and monitor SSH login attempts, and analysed the activity it received. It was mainly a hands-on way for me to explore how honeypots are used to observe potential cyber threats.',
  },

  {
    // Cabinet
    id: 'writepretty',
    // Filters
    groups: ['web'],
    // Project Switcher
    shortTitle: 'WritePretty',
    // Hero
    title: 'WritePretty',
    type: 'Web Application',
    featured: false,
    team: 'solo',
    summary: 'Rule-based text cleanup and formatting tool.',
    // Buttons
    liveDemo: 'https://asorajx.github.io/writepretty/',
    github: 'https://github.com/Asorajx/writepretty',
    documentation: 'https://github.com/Asorajx/writepretty/blob/main/docs/P02-writepretty.md',
    // Project Record
    date: 'September 2026',
    updated: 'November 2026',
    focus: 'Text cleanup',
    // Overview
    description: 'A lightweight client-side writing cleanup tool with configurable formatting rules, optional Markdown cleanup, browser-based spellcheck, History Mode, and local autosave without AI rewriting.',
    tech: {
      frontend: ['HTML', 'CSS', 'JavaScript'],
      backend: [],
      tools: [],
    },
    // Demo
    hasDemo: true,
    videoDemo: 'assets/previews/WritePretty-Demo2.mp4',
    // Then & Now
    oldImage: 'assets/images/WritePretty-v1.png',
    thenNowNote: 'The original version hid the cleanup controls in a separate panel away from the text, and its punctuation rule could wrongly alter names like “Fuse.js”. The updated version keeps the controls beside the editor as an icon rail and refines the rules to leave such names intact, so the tool is easier to use and more reliable.',
    // Story
    storyTitle: 'Why this project',
    story: 'I work with a lot of documents and reports for school, and I often find myself spending time fixing small formatting issues, especially when copying text from different sources. I wanted a quick way to clean things up without having to rely on AI every time. So I decided to build WritePretty, a tool that lets users quickly clean up their text and choose which formatting they want to remove, while keeping the original content unchanged.',
  },
  {
    // Cabinet
    id: 'loop',
    // Filters
    groups: ['web'],
    // Project Switcher
    shortTitle: 'LOOP',
    // Hero
    title: 'LOOP',
    type: 'Web Application',
    featured: false,
    team: 'solo',
    summary: 'Interactive visualizer for learning Python OOP.',
    // Buttons
    liveDemo: 'https://loop-duzg.onrender.com/',
    github: 'https://github.com/Asorajx/LOOP',
    documentation: 'https://github.com/Asorajx/LOOP/blob/main/docs/P03-LOOP-v2.md',
    // Project Record
    date: 'October 2026',
    updated: 'November 2026',
    focus: 'Python OOP learning',
    // Overview
    description: 'An interactive Python OOP visualizer that uses scenario-based simulations to show method execution, object interactions, state changes, inheritance, and source code in real time.',
    tech: {
      frontend: ['HTML', 'CSS', 'JavaScript'],
      backend: ['Python', 'FastAPI'],
      tools: [],
    },
    // Demo
    hasDemo: true,
    videoDemo: 'assets/previews/LOOP-Demo2.mp4',
    // Story
    storyTitle: 'Why this project',
    story: 'I built LOOP as a way to practise and reinforce what I\'d learnt about Python OOP in school, while also creating something that could help other students understand these concepts better. I wanted to make it easier to visualise how objects interact, how methods run, and how their states change in real time.',
    // Then & Now
    oldDemo: 'assets/previews/LOOP-Demo1.mp4',
    thenNowNote: 'The original interface was cluttered, making the source code difficult to follow. The updated version has a cleaner, more intuitive layout, with clearer code visualization and brief explanations of each concept, so Python OOP is easier to understand.',
  },
  {
    // Cabinet
    id: 'starjot',
    // Filters
    groups: ['web'],
    // Project Switcher
    shortTitle: 'Starjot',
    // Hero
    title: 'Starjot',
    type: 'Web Application',
    featured: false,
    team: 'solo',
    summary: 'A local workspace for notes and project planning.',
    // Buttons
    liveDemo: 'https://asorajx.github.io/starjot/#home',
    github: 'https://github.com/Asorajx/starjot',
    documentation: 'https://github.com/Asorajx/starjot/blob/main/docs/P04-starjot.md',
    // Project Record
    date: 'October 2026 - November 2026',
    focus: 'Note-taking and planning',
    // Overview
    description: 'A browser-based workspace that brings notes and project work together. Notespace supports rich text and visual canvases, while Boardspace organises work through list, board, and timeline views. Workspace data is stored locally in the browser.',
    tech: {
      frontend: ['React', 'TypeScript', 'CSS'],
      backend: [],
      tools: ['Vite', 'Vitest', 'GitHub Actions CI/CD'],
    },
    // Demo
    hasDemo: true,
    videoDemo: 'assets/previews/Starjot-Demo.mp4',
    // Story
    storyTitle: 'Why this project',
    story: 'I use note-taking apps a lot for school and projects, mainly Notion, but lately I\'ve found it a little too bloated with features I don\'t really need. I was curious about what a simpler alternative could look like, so I decided to experiment with building my own workspace for notes and project work. I also wanted to explore the idea of local data storage rather than relying entirely on the cloud. This led me to build Starjot.',
  },
  {
    // Cabinet
    id: 'exceldex',
    // Filters
    groups: ['web'],
    // Project Switcher
    shortTitle: 'ExcelDex',
    // Hero
    title: 'ExcelDex',
    type: 'Web Application',
    featured: false,
    team: 'solo',
    summary: 'Search-first quick reference for Excel functions and tips.',
    // Buttons
    liveDemo: 'https://asorajx.github.io/exceldex/',
    github: 'https://github.com/Asorajx/exceldex',
    documentation: '',
    // Project Record
    date: 'November 2026',
    focus: 'Excel quick reference',
    // Overview
    description: 'A browser-based quick reference for Excel functions and tips. Search by function name, task, or even a typo, then get a simple explanation, sample data, and an editable formula to copy into Excel. Search quality is measured against a set of test queries, including held-out ones.',
    tech: {
      frontend: ['React', 'TypeScript', 'CSS'],
      backend: [],
      tools: ['Vite', 'Vitest', 'axe-core'],
    },
    // Demo
    hasDemo: true,
    videoDemo: '',
    demoImages: [
      'assets/previews/ExcelDex-Preview1.png',
      'assets/previews/ExcelDex-Preview2.png',
      'assets/previews/ExcelDex-Preview3.png',
    ],
    // Story
    storyTitle: 'Why this project',
    story: 'I wanted to get better at Excel, and building a quick reference for it was a way to go through the functions and shortcuts I wasn\'t familiar with. My family also finds Excel confusing sometimes, so I made it something they could use too.',
  },
  {
    // Cabinet
    id: 'tenax',
    // Filters
    groups: ['desktop', 'security'],
    // Project Switcher
    shortTitle: 'Tenax',
    // Hero
    title: 'Tenax',
    type: 'Desktop Application',
    featured: true,
    team: 'solo',
    summary: 'Windows cybersecurity toolkit that explains its findings.',
    // Buttons
    liveDemo: '',
    github: 'https://github.com/Asorajx/tenax',
    documentation: 'https://github.com/Asorajx/tenax/blob/main/docs/P06-tenax.md',
    // Project Record
    date: 'November 2026',
    focus: 'Windows security checks',
    // Overview
    description: 'A Windows desktop cybersecurity toolkit with ten tools across passwords, scams and phishing, networks, and device security. Each tool explains what it found, why it matters, and what to do next, without security scores or claims that anything is safe. Checks run on the device wherever possible.',
    tech: {
      frontend: ['React', 'TypeScript', 'CSS'],
      backend: ['Rust'],
      tools: ['Tauri', 'Vite', 'GitHub Actions CI/CD'],
    },
    // Demo
    hasDemo: true,
    videoDemo: 'assets/previews/Tenax-Demo.mp4',
    // Story
    storyTitle: 'Why this project',
    story: 'After studying cybersecurity, I became interested in how security analysis actually works, so I wanted to try building some tools myself. I also wanted something light that I could use to check my own PC every now and then. That led me to build Tenax, a small Windows app that brings a few security checks together and explains what it finds and what to do next.',
  },
  {
    // Cabinet
    id: 'aekumi',
    // Filters
    groups: ['desktop'],
    // Project Switcher
    shortTitle: 'Aekumi',
    // Hero
    title: 'Aekumi',
    type: 'Desktop Application',
    featured: true,
    team: 'solo',
    summary: 'Desktop app for designing software systems and planning the work.',
    // Buttons
    liveDemo: '',
    github: 'https://github.com/Asorajx/Aekumi',
    documentation: 'https://github.com/Asorajx/Aekumi/blob/main/docs/P07-aekumi.md',
    // Project Record
    date: 'November 2026 - December 2026',
    focus: 'System design and planning',
    // Overview
    description: 'A Windows desktop app that brings class, architecture, use case, sequence and wireframe diagrams together with a Scrumban board on one shared model. Each element is defined once and stays in step on every diagram that shows it, and tasks link to the elements they build. Each project is stored in a single file on the computer.',
    tech: {
      frontend: ['React', 'TypeScript', 'React Flow'],
      backend: ['Electron', 'SQLite'],
      tools: ['Vite', 'Vitest', 'Playwright', 'electron-builder', 'GitHub Actions CI/CD'],
    },
    // Demo
    hasDemo: true,
    videoDemo: 'assets/previews/Aekumi-Demo.mp4',
    // Story
    storyTitle: 'Why this project',
    story: 'I was studying software development at the time, and planning and design were a big part of how I wanted to work on projects. To make that workflow smoother, I built Aekumi, one place to draw the diagrams and keep track of the tasks, to use for my own future projects.',
  },
]


/* =========================
   Project Colours
   ========================= */

/* Each project's own colour, used for transitions and accents. */
window.projectTones = {
  mosaic: '#33406b',
  honeypot: '#7a5a1f',
  writepretty: '#2f6f9f',
  loop: '#262b36',
  starjot: '#3a4fc0',
  exceldex: '#2a7048',
  tenax: '#1c2733',
  aekumi: '#4a362c',
}


/* =========================
   Project Manager
   ========================= */

/* Shares the featured entries with the page scripts. */
window.ProjectManager = {
  getFeatured: () => window.portfolioProjects.filter(project => project.featured),
}
