// Single source of truth for all portfolio content.
// Edit this file to update the site.

export const profile = {
  name: 'Saurav Chakraborty',
  first: 'Saurav',
  last: 'Chakraborty',
  title: 'Senior Full Stack Developer',
  location: 'India',
  email: 'sauravchakraborty2011@gmail.com',
  linkedin: 'https://www.linkedin.com/in/saurav-chakraborty-389a71127/',
  github: 'https://github.com/Saurav1312',
  resume: '/Saurav_Chakraborty_Resume.pdf',
  tagline:
    'I design and ship scalable web systems, from database schema and APIs to real-time dashboards and the pipelines that deploy them.',
  description:
    'Saurav Chakraborty is a Senior Full Stack Developer with 6+ years of experience building scalable applications with React, Next.js, Angular, Node.js, NestJS and TypeScript.',
};

export const stats = [
  { value: 6, suffix: '+', label: 'years building production software' },
  { value: 6, suffix: '+', label: 'variant domains experience' }
];

export const about = {
  statement:
    'I own projects end to end: architecture, low-level design and database modelling, through frontend, deployment and production hardening.',
  body: [
    'Over six years I have built enterprise applications across Fintech, Life Sciences, Aviation, Petrochemical Industry and E-Commerce. I design REST and WebSocket APIs, microservices, authentication systems and cloud deployments, and I care about code that stays readable a year later.',
    'My current focus is AI-powered application development, and writing production APIs in FastAPI alongside my Node.js work.',
  ],
  facts: [
    { label: 'Based in', value: 'India' },
    { label: 'Focus', value: 'Full stack, microservices, real-time systems' },
    { label: 'Learning', value: 'FastAPI, AI-powered applications' },
    { label: 'Degree', value: 'B.Tech, Applied Electronics & Instrumentation' },
  ],
  highlights: [
    {
      title: 'End-to-end ownership',
      text: 'LLD and DB design through deployment and monitoring, delivered independently.',
    },
    {
      title: 'Domain breadth',
      text: 'Fintech, Life Sciences, Aviation, Petrochemical Industry and E-Commerce.',
    },
    {
      title: 'Always upskilling',
      text: 'Writing production FastAPI services and exploring AI-driven products.',
    },
  ],
};

export type SkillGroup = {
  id: string;
  name: string;
  blurb: string;
  items: string[];
};

export const skillGroups: SkillGroup[] = [
  {
    id: 'frontend',
    name: 'Frontend',
    blurb: 'Component-driven interfaces that stay fast with real data.',
    items: ['React.js', 'Next.js', 'Angular', 'TypeScript', 'JavaScript', 'Ionic', 'HTML5 / CSS3', 'Bootstrap'],
  },
  {
    id: 'backend',
    name: 'Backend',
    blurb: 'Typed, documented services and real-time channels.',
    items: ['Node.js', 'Express.js', 'NestJS', 'FastAPI', 'REST APIs', 'WebSockets', 'Microservices'],
  },
  {
    id: 'data',
    name: 'Data & Architecture',
    blurb: 'Schemas and system design that survive growth.',
    items: ['MySQL', 'PostgreSQL', 'MongoDB', 'Elasticsearch', 'DB Design', 'LLD / Architecture'],
  },
  {
    id: 'devops',
    name: 'Delivery & Security',
    blurb: 'Shipping safely and keeping it locked down.',
    items: ['CI/CD', 'Docker', 'Kubernetes', 'Azure AD SSO', 'JWT / RBAC', 'Git / GitHub', 'Testing'],
  },
];

export const marquee = [
  'React', 'Next.js', 'TypeScript', 'Node.js', 'NestJS', 'Angular', 'Express', 'MySQL',
  'PostgreSQL', 'WebSockets', 'Microservices', 'Docker', 'Kubernetes', 'FastAPI', 'CI/CD', 'Three.js',
];

export type Role = {
  company: string;
  role: string;
  period: string;
  location: string;
  domain: string;
  summary: string;
  points: string[];
  stack: string[];
};

export const experience: Role[] = [
  {
    company: 'TCG Digital',
    role: 'Software Developer',
    period: 'Mar 2023 – Present',
    location: 'Kolkata',
    domain: 'Life Sciences, Aviation, Petrochemical Industry, Manufacturing',
    summary: 'Enterprise applications for Life Sciences, Aviation, Petrochemical Industry and Manufacturing clients.',
    points: [
      'Architected full-stack applications from scratch, owning system design, DB schema, navigation flows and role-based authorization.',
      'Built real-time WebSocket features for live data streaming across enterprise dashboards.',
      'Delivered production microservices with Node.js, NestJS and Express.js on optimised MySQL / PostgreSQL schemas.',
      'Owned deployment: CI/CD pipelines, Kubernetes and cloud deployments, Azure AD SSO, JWT auth, RBAC and API hardening.',
      'Integrated Elasticsearch and worked with product and design teams on documented, consistent APIs.',
    ],
    stack: ['React', 'Next.js', 'NestJS', 'Node.js', 'MySQL', 'PostgreSQL', 'Kubernetes', 'Elasticsearch'],
  },
  {
    company: 'Block Stack Pvt. Ltd.',
    role: 'Full Stack Developer',
    period: 'Oct 2021 – Feb 2023',
    location: 'Bangalore',
    domain: 'Fintech',
    summary: 'Built Paycircle, a production fintech platform, from scratch.',
    points: [
      'Engineered reusable component libraries, scalable style systems and JWT-secured routing in React.',
      'Integrated Plaid bank-account verification and Trulioo government KYC / ID verification.',
      'Implemented OCR for automated document processing and form autofill.',
      'Built WebSocket feeds for live transaction updates and tuned rendering of high-volume financial data.',
    ],
    stack: ['React', 'Node.js', 'Express.js', 'MySQL', 'WebSockets', 'Plaid', 'Trulioo'],
  },
  {
    company: 'Crecientech Infosystem',
    role: 'Software Engineer',
    period: 'Aug 2020 – Jun 2021',
    location: 'Bangalore',
    domain: 'Enterprise web and mobile',
    summary: 'Enterprise web and mobile modules on Angular and Ionic.',
    points: [
      'Built and maintained Angular modules, components and services; shipped cross-platform features with Ionic.',
      'Refactored legacy components, optimised API calls and introduced reusable service patterns.',
    ],
    stack: ['Angular', 'Ionic', 'Node.js', 'Express.js', 'MySQL'],
  },
  {
    company: 'Edvantage Point Technologies',
    role: 'Web Developer',
    period: 'Aug 2019 – Jan 2020',
    location: 'Bangalore',
    domain: 'E-Commerce',
    summary: 'Front end of Edkart, an education e-commerce platform.',
    points: ['Built product listing pages, cart modules and checkout flows in Angular, from the ground up.'],
    stack: ['Angular', 'HTML', 'CSS', 'Bootstrap', 'JavaScript'],
  },
];

export const education = [
  {
    school: 'College of Engineering and Management, Kolaghat',
    degree: 'B.Tech, Applied Electronics & Instrumentation Engineering',
    period: '2013 – 2017',
  },
  {
    school: 'Guru Nanak Higher Secondary School, Ranchi',
    degree: 'Higher Secondary (Science)',
    period: '2013',
  },
  {
    school: 'Surendranath Centenary School, Ranchi',
    degree: 'Secondary School',
    period: '2011',
  },
];

export const navLinks = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];
