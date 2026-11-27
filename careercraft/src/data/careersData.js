/**
 * CareerCraft PK - Centralized Career Data
 * Single source of truth for Careers, Career Details, Skill Gap Analysis, and Dashboard.
 */

export const careerCategories = [
  "All Careers",
  "Technology",
  "Design",
  "Business",
  "Education",
];

export const careerSkillStorageKeys = [
  "frontend",
  "backend",
  "uiux",
  "graphic",
  "marketing",
  "business",
  "education",
  "technicalTraining",
];

export const careers = [
  {
    id: 1,
    key: "frontend",
    title: "Frontend Developer",
    category: "Technology",
    icon: "</>",
    level: "Entry Level",
    description: "Build responsive websites and interactive user interfaces.",
    detailDescription:
      "Build responsive websites and interactive user interfaces that people can use easily.",
    previewSkills: ["HTML & CSS", "JavaScript", "React"],
    skills: ["HTML", "CSS", "JavaScript", "React", "Git and GitHub"],
    responsibilities: [
      "Build website layouts using HTML and CSS.",
      "Add interactivity with JavaScript.",
      "Develop reusable interfaces with React.",
      "Test websites on different screen sizes.",
    ],
    tools: ["VS Code", "React", "Chrome DevTools", "GitHub"],
    roadmap: [
      "Learn HTML fundamentals",
      "Practice CSS and responsive design",
      "Understand JavaScript",
      "Build projects with React",
      "Publish projects on GitHub and Vercel",
    ],
    skillGapKey: "frontend",
  },
  {
    id: 2,
    key: "backend",
    title: "Backend Developer",
    category: "Technology",
    icon: "{ }",
    level: "Entry Level",
    description: "Develop server-side applications, APIs, and database systems.",
    detailDescription:
      "Build the server-side logic, APIs, and databases that power web applications.",
    previewSkills: ["Node.js", "Express", "SQL"],
    skills: ["JavaScript", "Node.js", "Express", "PostgreSQL", "REST APIs"],
    responsibilities: [
      "Create APIs for frontend applications.",
      "Process and validate user requests.",
      "Store and retrieve information from databases.",
      "Implement authentication and security.",
    ],
    tools: ["VS Code", "Postman", "Node.js", "PostgreSQL"],
    roadmap: [
      "Learn JavaScript fundamentals",
      "Understand Node.js",
      "Build APIs with Express",
      "Learn SQL and PostgreSQL",
      "Practice authentication and API security",
    ],
    skillGapKey: "backend",
  },
  {
    id: 3,
    key: "uiux",
    title: "UI/UX Designer",
    category: "Design",
    icon: "✳",
    level: "Entry Level",
    description: "Design accessible, intuitive, and user-friendly digital products.",
    detailDescription:
      "Create useful, accessible, and attractive digital experiences through research and design.",
    previewSkills: ["Figma", "Wireframes", "Prototyping"],
    skills: [
      "Figma",
      "Wireframing",
      "Prototyping",
      "Typography",
      "User Research",
    ],
    responsibilities: [
      "Understand user needs and problems.",
      "Create wireframes and user flows.",
      "Design interfaces and prototypes.",
      "Test designs and improve usability.",
    ],
    tools: ["Figma", "FigJam", "Canva"],
    roadmap: [
      "Learn UI/UX design principles",
      "Practice user research and user flows",
      "Create wireframes in Figma",
      "Design high-fidelity interfaces",
      "Build a portfolio with case studies",
    ],
    skillGapKey: "uiux",
  },
  {
    id: 4,
    key: "graphic",
    title: "Graphic Designer",
    category: "Design",
    icon: "◈",
    level: "Entry Level",
    description: "Create visual content for brands, campaigns, and digital media.",
    detailDescription:
      "Create visual content for brands, marketing campaigns, and digital media.",
    previewSkills: ["Typography", "Canva", "Branding"],
    skills: [
      "Typography",
      "Color Theory",
      "Layout Design",
      "Branding",
      "Visual Communication",
    ],
    responsibilities: [
      "Design graphics for digital and print materials.",
      "Create layouts using typography and color.",
      "Develop consistent visual identities for brands.",
      "Revise designs based on project requirements and feedback.",
    ],
    tools: ["Canva", "Adobe Photoshop", "Adobe Illustrator", "Figma"],
    roadmap: [
      "Learn design principles and color theory",
      "Practice typography and layout design",
      "Create graphics using a design tool",
      "Develop branding and social media projects",
      "Build a portfolio of original designs",
    ],
    skillGapKey: "graphic",
  },
  {
    id: 5,
    key: "marketing",
    title: "Digital Marketer",
    category: "Business",
    icon: "↗",
    level: "Entry Level",
    description: "Help businesses reach audiences through digital campaigns.",
    detailDescription:
      "Help businesses reach audiences through search engines, content, social media, and digital campaigns.",
    previewSkills: ["SEO", "Social Media", "Analytics"],
    skills: [
      "SEO",
      "Content Marketing",
      "Social Media Marketing",
      "Analytics",
      "Campaign Planning",
    ],
    responsibilities: [
      "Plan and manage digital marketing campaigns.",
      "Research audiences and keywords.",
      "Create and optimize marketing content.",
      "Measure campaign performance and report results.",
    ],
    tools: [
      "Google Analytics",
      "Google Search Console",
      "Google Ads",
      "Canva",
    ],
    roadmap: [
      "Learn digital marketing fundamentals",
      "Understand SEO and keyword research",
      "Practice content and social media marketing",
      "Learn campaign analytics and reporting",
      "Create sample campaigns and a portfolio",
    ],
    skillGapKey: "marketing",
  },
  {
    id: 6,
    key: "business",
    title: "Business Analyst",
    category: "Business",
    icon: "▤",
    level: "Entry Level",
    description: "Analyze business needs and turn data into useful insights.",
    detailDescription:
      "Analyze business needs, document requirements, and help teams make informed decisions.",
    previewSkills: ["Communication", "Excel", "Analysis"],
    skills: [
      "Analytical Thinking",
      "Communication",
      "Excel",
      "Requirements Gathering",
      "Data Interpretation",
    ],
    responsibilities: [
      "Gather and document business requirements.",
      "Analyze processes and identify improvements.",
      "Prepare reports and interpret business data.",
      "Communicate findings with stakeholders.",
    ],
    tools: ["Microsoft Excel", "Power BI", "Jira", "SQL"],
    roadmap: [
      "Learn business analysis fundamentals",
      "Practice Excel and data analysis",
      "Learn requirements documentation",
      "Explore SQL and data visualization",
      "Create sample business analysis case studies",
    ],
    skillGapKey: "business",
  },
  {
    id: 7,
    key: "education",
    title: "Teacher",
    category: "Education",
    icon: "✎",
    level: "Entry Level",
    description: "Help learners understand concepts and develop new skills.",
    detailDescription:
      "Help learners understand concepts, develop knowledge, and build useful skills.",
    previewSkills: ["Communication", "Planning", "Teaching"],
    skills: [
      "Communication",
      "Lesson Planning",
      "Classroom Management",
      "Subject Knowledge",
      "Assessment",
      "Teaching Methods",
      "Student Engagement",
      "Learning Materials",
    ],
    responsibilities: [
      "Prepare lesson plans and learning materials.",
      "Explain concepts using suitable teaching methods.",
      "Assess student understanding and progress.",
      "Provide feedback and support learners.",
    ],
    tools: [
      "Google Classroom",
      "Microsoft PowerPoint",
      "Google Docs",
      "Learning Management Systems",
    ],
    roadmap: [
      "Develop strong subject knowledge",
      "Learn lesson planning and teaching methods",
      "Practice preparing learning materials",
      "Develop assessment and classroom skills",
      "Build teaching experience and a portfolio",
    ],
    skillGapKey: "education",
  },
  {
    id: 8,
    key: "technicalTraining",
    title: "Technical Trainer",
    category: "Education",
    icon: "⌘",
    level: "Entry Level",
    description: "Teach practical software, programming, or technical skills.",
    detailDescription:
      "Teach practical software, programming, or technical skills through structured learning sessions.",
    previewSkills: ["Presentation", "Technical Skills", "Mentoring"],
    skills: [
      "Technical Knowledge",
      "Presentation",
      "Communication",
      "Instructional Design",
      "Problem Solving",
    ],
    responsibilities: [
      "Prepare technical training materials.",
      "Demonstrate software and technical workflows.",
      "Guide learners through practical exercises.",
      "Evaluate learning progress and improve training sessions.",
    ],
    tools: [
      "PowerPoint",
      "Google Classroom",
      "Zoom",
      "Learning Management Systems",
    ],
    roadmap: [
      "Build expertise in a technical subject",
      "Practice explaining technical concepts simply",
      "Create lessons and hands-on exercises",
      "Learn assessment and instructional design",
      "Prepare a sample technical training session",
    ],
    skillGapKey: "technicalTraining",
  },
];

/**
 * Career skills dictionary used by Skill Gap Analysis and Dashboard.
 */
export const careerSkills = {
  frontend: {
    title: "Frontend Developer",
    description: "Build responsive websites and interactive user interfaces.",
    skills: ["HTML", "CSS", "JavaScript", "React", "Git and GitHub"],
  },
  backend: {
    title: "Backend Developer",
    description: "Build APIs, server-side applications, and databases.",
    skills: ["JavaScript", "Node.js", "Express", "PostgreSQL", "REST APIs"],
  },
  uiux: {
    title: "UI/UX Designer",
    description: "Design accessible and user-friendly digital experiences.",
    skills: [
      "Figma",
      "Wireframing",
      "Prototyping",
      "Typography",
      "User Research",
    ],
  },
  graphic: {
    title: "Graphic Designer",
    description:
      "Create visual content, brand identities, and marketing designs.",
    skills: [
      "Typography",
      "Color Theory",
      "Layout Design",
      "Branding",
      "Visual Communication",
    ],
  },
  marketing: {
    title: "Digital Marketer",
    description:
      "Reach audiences and grow businesses through digital marketing campaigns.",
    skills: [
      "SEO",
      "Content Marketing",
      "Social Media Marketing",
      "Analytics",
      "Campaign Planning",
    ],
  },
  business: {
    title: "Business Analyst",
    description:
      "Analyze business needs, document requirements, and interpret data.",
    skills: [
      "Analytical Thinking",
      "Communication",
      "Excel",
      "Requirements Gathering",
      "Data Interpretation",
    ],
  },
  education: {
    title: "Teacher",
    description: "Plan lessons, support learners, and assess student progress.",
    skills: [
      "Communication",
      "Lesson Planning",
      "Classroom Management",
      "Subject Knowledge",
      "Assessment",
      "Teaching Methods",
      "Student Engagement",
      "Learning Materials",
    ],
  },
  technicalTraining: {
    title: "Technical Trainer",
    description:
      "Teach technical concepts through structured lessons and practical exercises.",
    skills: [
      "Technical Knowledge",
      "Presentation",
      "Communication",
      "Instructional Design",
      "Problem Solving",
    ],
  },
};

/**
 * Goal matchers used by Dashboard to determine a user's target career key.
 */
export const careerMatchers = [
  {
    key: "frontend",
    terms: [
      "frontend",
      "front end",
      "react",
      "html",
      "css developer",
      "web developer",
      "web development",
    ],
  },
  {
    key: "backend",
    terms: [
      "backend",
      "back end",
      "node js",
      "express js",
      "api developer",
      "server side developer",
    ],
  },
  {
    key: "uiux",
    terms: [
      "ui ux",
      "ui designer",
      "ux designer",
      "user experience",
      "user interface designer",
      "product designer",
    ],
  },
  {
    key: "graphic",
    terms: ["graphic designer", "graphic design", "visual designer"],
  },
  {
    key: "marketing",
    terms: [
      "digital marketer",
      "digital marketing",
      "seo specialist",
      "seo analyst",
      "content marketer",
      "social media marketer",
    ],
  },
  {
    key: "business",
    terms: ["business analyst", "business analysis"],
  },
  {
    key: "education",
    terms: ["teacher", "educator", "school teacher"],
  },
  {
    key: "technicalTraining",
    terms: [
      "technical trainer",
      "technical training",
      "it trainer",
      "software trainer",
    ],
  },
];

export function getCareerById(id) {
  return careers.find((career) => career.id === Number(id)) || null;
}

export function getCareerByKey(key) {
  return careers.find((career) => career.key === key) || null;
}
