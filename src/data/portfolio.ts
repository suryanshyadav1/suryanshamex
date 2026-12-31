export type SectionId = 'about' | 'skills' | 'projects' | 'experience' | 'contact'

export interface PlanetInfo {
  id: string
  name: string
  classification: string
  radius: number
  orbitRadius: number
  baseAngle: number
  orbitSpeed: number
  rotationSpeed: number
  tiltDeg: number
  description: string
  distanceAU: string
  diameterKm: string
  period: string
  atmosphereColor?: string
  hasRing?: boolean
}

export interface SkillItem {
  id: string
  name: string
  category: string
  color: string
  accent: string
  description: string
  focusAreas: string[]
}

export interface ProjectItem {
  id: string
  title: string
  subtitle: string
  description: string
  stack: string[]
  status: string
  githubUrl: string
  liveUrl: string
  isPlaceholder: boolean
}

export interface BuildingDistrict {
  id: SectionId
  index: string
  name: string
  buildingTitle: string
  tagline: string
  position: [number, number, number]
  focusCamera: [number, number, number]
  focusTarget: [number, number, number]
  scrollProgress: number
  accent: string
}

export const DEVELOPER = {
  name: 'SURYANSH YADAV',
  shortName: 'SY',
  role: 'SOFTWARE DEVELOPER',
  location: 'India',
  headline: 'BEYOND THE DIGITAL UNIVERSE',
  subheadline: 'WELCOME TO MY WORLD',
  cityTitle: 'ENTERING THE WORLD OF SURYANSH YADAV',
  description:
    'Passionate software developer focused on building innovative digital experiences, solving problems and exploring modern technologies.',
  introParagraphs: [
    'I approach software engineering as craft—balancing algorithmic clarity with expressive visual systems. From low-level memory foundations in C and C++ to structured object-oriented systems in Java, versatile problem solving in Python, and interactive web experiences built with HTML, CSS, and JavaScript, I enjoy understanding how every layer fits together.',
    'This digital world represents that curiosity: starting from the vast expanse of space, descending toward India, and arriving inside a living architectural skyline where each structure reflects a pillar of my work.',
  ],
  interests: [
    'Systems & Low-Level Programming',
    'Algorithms & Data Structures',
    'Interactive 3D Web Experiences',
    'Full-Stack Web Engineering',
    'Clean Architecture & Performance',
    'Exploring Modern Developer Tooling',
  ],
  learningJourney: [
    {
      phase: '01 — Foundations',
      title: 'Procedural Thinking & Memory',
      detail: 'Strengthening core computer science fundamentals with C, exploring pointers, memory layout, and algorithmic efficiency.',
    },
    {
      phase: '02 — Object-Oriented & Logic',
      title: 'Structured Software Design',
      detail: 'Expanding into C++ and Java to practice modular architecture, data structures, problem solving, and maintainable code patterns.',
    },
    {
      phase: '03 — Scripting & Prototyping',
      title: 'Rapid Exploration with Python',
      detail: 'Using Python for automation, clean algorithmic prototyping, and exploring broader software engineering workflows.',
    },
    {
      phase: '04 — Interactive Interfaces',
      title: 'Modern Web Engineering',
      detail: 'Crafting responsive, visually engaging experiences on the web with HTML, CSS, JavaScript, and interactive 3D graphics.',
    },
  ],
  goals: [
    'Build reliable, high-craft software that solves tangible real-world problems.',
    'Deepen mastery of computer science fundamentals and modern web architecture.',
    'Contribute to meaningful open-source projects and collaborative engineering teams.',
    'Continuously push the intersection of engineering precision and digital design.',
  ],
  contact: {
    email: 'suryanshyadvanshi@gmail.com',
    phone: '8750521712',
    github: 'https://github.com/suryanshyadav1',
    githubLabel: 'github.com/suryanshyadav1',
    linkedin: 'https://linkedin.com/in/your-linkedin-profile',
    linkedinLabel: 'linkedin.com/in/your-linkedin-profile',
    note: 'LinkedIn currently uses a placeholder — update it in src/data/portfolio.ts with your live profile URL.',
  },
}

export const SKILLS: SkillItem[] = [
  {
    id: 'c',
    name: 'C',
    category: 'Systems & Core',
    color: '#6ca6f2',
    accent: '#9fc5f8',
    description:
      'Strong foundation in structured procedural programming, pointers, manual memory management, and understanding how software interacts closely with hardware.',
    focusAreas: ['Memory & Pointers', 'Core Data Structures', 'Low-Level Logic'],
  },
  {
    id: 'cpp',
    name: 'C++',
    category: 'Systems & Algorithms',
    color: '#7f9cf5',
    accent: '#b4c6fc',
    description:
      'Applying object-oriented design, generic programming, and the Standard Template Library (STL) to build efficient, problem-solving software.',
    focusAreas: ['STL & Containers', 'OOP Architecture', 'Problem Solving'],
  },
  {
    id: 'java',
    name: 'JAVA',
    category: 'Object-Oriented Engineering',
    color: '#9aa7c7',
    accent: '#d0d9ed',
    description:
      'Writing structured, portable, object-oriented applications with clean class hierarchies, strong typing, and maintainable software design principles.',
    focusAreas: ['Class Design', 'Collections Framework', 'Cross-Platform Apps'],
  },
  {
    id: 'python',
    name: 'PYTHON',
    category: 'Scripting & Problem Solving',
    color: '#7eb6e6',
    accent: '#b2d6f4',
    description:
      'Leveraging readable syntax and Python’s rich ecosystem for clean algorithmic exploration, scripting, automation, and fast prototyping.',
    focusAreas: ['Automation Scripts', 'Clean Algorithms', 'Rapid Prototyping'],
  },
  {
    id: 'html',
    name: 'HTML',
    category: 'Web Structure',
    color: '#b8c4db',
    accent: '#dde5f2',
    description:
      'Authoring semantic, accessible, and well-structured document foundations that support modern web applications across devices.',
    focusAreas: ['Semantic Markup', 'Accessibility', 'SEO Foundations'],
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'Visual Systems & Layout',
    color: '#88b8f8',
    accent: '#bdd9fc',
    description:
      'Designing responsive layouts, refined typography, smooth motion transitions, and polished glassmorphic interfaces tailored for every screen.',
    focusAreas: ['Flexbox & Grid', 'Responsive Design', 'Motion & Depth'],
  },
  {
    id: 'javascript',
    name: 'JAVASCRIPT',
    category: 'Interactive Web & Logic',
    color: '#a3b3f5',
    accent: '#d1dafc',
    description:
      'Powering dynamic client-side interactions, asynchronous workflows, and real-time interactive visuals across modern web applications.',
    focusAreas: ['DOM & Events', 'ES6+ Modern Syntax', 'Interactive UI'],
  },
]

export const PROJECTS: ProjectItem[] = [
  {
    id: 'upget',
    title: 'UpGet Platform',
    subtitle: 'Live Production Web Platform',
    description:
      'Feature-rich web platform designed for high efficiency, streamlined user interactions, and rapid response times on a modern, responsive architecture.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Responsive UI'],
    status: 'Live Deployment',
    githubUrl: 'https://github.com/suryanshyadav1',
    liveUrl: 'https://upget.netlify.app',
    isPlaceholder: false,
  },
  {
    id: 'cokc',
    title: 'COKC Application',
    subtitle: 'High-Performance Web App',
    description:
      'Modern web application crafted with clean front-end design, optimized asset delivery, and intuitive cross-device navigation.',
    stack: ['HTML', 'CSS', 'JavaScript', 'UI/UX'],
    status: 'Live Deployment',
    githubUrl: 'https://github.com/suryanshyadav1',
    liveUrl: 'https://cokc.netlify.app',
    isPlaceholder: false,
  },
  {
    id: 'amex-site',
    title: 'AMEX // Developer & Security Portfolio',
    subtitle: 'Live Personal Portfolio (Scroll Finale)',
    description:
      'Cyber-inspired full-stack portfolio featuring an interactive terminal, project showcase, skill matrix, and AI assistant — also embedded right at the final scroll of this 3D experience.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Python'],
    status: 'Live Deployment',
    githubUrl: 'https://github.com/suryanshyadav1',
    liveUrl: 'https://suryanshyaduvanshi.netlify.app',
    isPlaceholder: false,
  },
  {
    id: 'project-3d',
    title: 'Interactive 3D Space-to-City Portfolio',
    subtitle: 'Featured WebGL Experience',
    description:
      'This continuous scroll-driven 3D portfolio—combining real 50m Earth coastlines, procedural planetary shaders, atmospheric dive transitions, HDR reflections, and an interactive futuristic skyline.',
    stack: ['JavaScript', 'HTML', 'CSS', 'Three.js'],
    status: 'Live Showcase',
    githubUrl: 'https://github.com/suryanshyadav1/suryanshamex',
    liveUrl: '#',
    isPlaceholder: false,
  },
]

export const PLANETS: PlanetInfo[] = [
  {
    id: 'mercury',
    name: 'MERCURY',
    classification: 'Terrestrial Planet',
    radius: 0.72,
    orbitRadius: 18,
    baseAngle: -0.75,
    orbitSpeed: 0.04,
    rotationSpeed: 0.06,
    tiltDeg: 0.03,
    description: 'Cratered silicate world orbiting closest to the solar corona.',
    distanceAU: '0.39 AU',
    diameterKm: '4,879 km',
    period: '88 days',
  },
  {
    id: 'venus',
    name: 'VENUS',
    classification: 'Terrestrial Planet',
    radius: 1.32,
    orbitRadius: 27,
    baseAngle: 0.42,
    orbitSpeed: 0.028,
    rotationSpeed: -0.02,
    tiltDeg: 177.3,
    description: 'Wrapped in dense golden-ivory clouds reflecting intense solar glare.',
    distanceAU: '0.72 AU',
    diameterKm: '12,104 km',
    period: '225 days',
    atmosphereColor: '#e8c488',
  },
  {
    id: 'mars',
    name: 'MARS',
    classification: 'Terrestrial Planet',
    radius: 1.05,
    orbitRadius: 43,
    baseAngle: 0.65,
    orbitSpeed: 0.018,
    rotationSpeed: 0.14,
    tiltDeg: 25.2,
    description: 'Iron-oxide plains, ancient canyons, and a thin dusty amber atmosphere.',
    distanceAU: '1.52 AU',
    diameterKm: '6,779 km',
    period: '687 days',
    atmosphereColor: '#cf744c',
  },
  {
    id: 'jupiter',
    name: 'JUPITER',
    classification: 'Gas Giant',
    radius: 3.7,
    orbitRadius: 62,
    baseAngle: -0.45,
    orbitSpeed: 0.01,
    rotationSpeed: 0.24,
    tiltDeg: 3.1,
    description: 'Colossal banded ammonia storms led by the ancient Great Red Spot.',
    distanceAU: '5.20 AU',
    diameterKm: '139,820 km',
    period: '11.9 yrs',
    atmosphereColor: '#d9c4a3',
  },
  {
    id: 'saturn',
    name: 'SATURN',
    classification: 'Ringed Gas Giant',
    radius: 3.1,
    orbitRadius: 84,
    baseAngle: 0.28,
    orbitSpeed: 0.007,
    rotationSpeed: 0.22,
    tiltDeg: 26.7,
    description: 'Pale ochre giant framed by translucent ice and silicate ring bands.',
    distanceAU: '9.58 AU',
    diameterKm: '116,460 km',
    period: '29.5 yrs',
    atmosphereColor: '#e4cfa3',
    hasRing: true,
  },
  {
    id: 'uranus',
    name: 'URANUS',
    classification: 'Ice Giant',
    radius: 1.9,
    orbitRadius: 102,
    baseAngle: -0.18,
    orbitSpeed: 0.005,
    rotationSpeed: -0.16,
    tiltDeg: 97.8,
    description: 'Tilted ice world glowing pale cyan beneath calm methane haze.',
    distanceAU: '19.2 AU',
    diameterKm: '50,724 km',
    period: '84 yrs',
    atmosphereColor: '#98dce8',
  },
  {
    id: 'neptune',
    name: 'NEPTUNE',
    classification: 'Ice Giant',
    radius: 1.85,
    orbitRadius: 118,
    baseAngle: 0.14,
    orbitSpeed: 0.004,
    rotationSpeed: 0.18,
    tiltDeg: 28.3,
    description: 'Deep cobalt ocean-world swept by supersonic high-altitude winds.',
    distanceAU: '30.1 AU',
    diameterKm: '49,244 km',
    period: '165 yrs',
    atmosphereColor: '#4c7be8',
  },
]

// City sits centered around world origin (0, -240, 0) so space stays dramatically overhead
export const CITY_ORIGIN_Y = -240

export const DISTRICTS: BuildingDistrict[] = [
  {
    id: 'about',
    index: '01',
    name: 'ABOUT ME',
    buildingTitle: 'Aether Spire',
    tagline: 'Identity · Curiosity · Vision',
    position: [-26, CITY_ORIGIN_Y, 10],
    focusCamera: [-6, CITY_ORIGIN_Y + 19, 36],
    focusTarget: [-26, CITY_ORIGIN_Y + 20, 10],
    scrollProgress: 0.71,
    accent: '#8ec5ff',
  },
  {
    id: 'skills',
    index: '02',
    name: 'SKILLS',
    buildingTitle: 'Quantum Tech Tower',
    tagline: 'C · C++ · Java · Python · HTML · CSS · JS',
    position: [28, CITY_ORIGIN_Y, 4],
    focusCamera: [2, CITY_ORIGIN_Y + 20, 31],
    focusTarget: [28, CITY_ORIGIN_Y + 21, 4],
    scrollProgress: 0.78,
    accent: '#9aa7ff',
  },
  {
    id: 'projects',
    index: '03',
    name: 'PROJECTS',
    buildingTitle: 'Innovation Pavilion',
    tagline: 'Selected Builds · Architecture · Demos',
    position: [-28, CITY_ORIGIN_Y, -34],
    focusCamera: [-2, CITY_ORIGIN_Y + 14, -10],
    focusTarget: [-28, CITY_ORIGIN_Y + 11, -34],
    scrollProgress: 0.85,
    accent: '#cfd9e8',
  },
  {
    id: 'experience',
    index: '04',
    name: 'EXPERIENCE',
    buildingTitle: 'Apex Executive Center',
    tagline: 'Learning Journey · Engineering Focus',
    position: [26, CITY_ORIGIN_Y, -40],
    focusCamera: [-1, CITY_ORIGIN_Y + 18, -14],
    focusTarget: [26, CITY_ORIGIN_Y + 19, -40],
    scrollProgress: 0.91,
    accent: '#8ec5ff',
  },
  {
    id: 'contact',
    index: '05',
    name: 'CONTACT',
    buildingTitle: 'Horizon Comm Tower',
    tagline: 'Connect · Collaborate · Build',
    position: [0, CITY_ORIGIN_Y, -78],
    focusCamera: [0, CITY_ORIGIN_Y + 24, -36],
    focusTarget: [0, CITY_ORIGIN_Y + 27, -78],
    scrollProgress: 0.98,
    accent: '#a9b7ff',
  },
]

export const SCENE_MILESTONES = [
  { id: 'space', label: 'Deep Space', progress: 0.0, scene: '01' },
  { id: 'solar', label: 'Solar System', progress: 0.24, scene: '02' },
  { id: 'earth', label: 'Earth Orbit', progress: 0.43, scene: '03' },
  { id: 'india', label: 'India Approach', progress: 0.51, scene: '03' },
  { id: 'landing', label: 'City Descent', progress: 0.62, scene: '04' },
  { id: 'about', label: 'About', progress: 0.71, scene: '05' },
  { id: 'skills', label: 'Skills', progress: 0.78, scene: '05' },
  { id: 'projects', label: 'Projects', progress: 0.85, scene: '05' },
  { id: 'experience', label: 'Experience', progress: 0.91, scene: '05' },
  { id: 'contact', label: 'Contact', progress: 0.98, scene: '05' },
] as const
