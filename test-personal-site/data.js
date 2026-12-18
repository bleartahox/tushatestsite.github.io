/* =====================================================================
   data.js — ALL editable content for the portfolio lives here.
   ---------------------------------------------------------------------
   Edit this file to update the site. You never need to touch script.js
   for content changes. Anything set to `null` is treated as "not added
   yet": the site shows a quiet placeholder instead of a broken link.

   Quick guide (search for the CAPITALISED tags below):
     [CONTACT]    email, GitHub, LinkedIn
     [CV]         Download CV buttons
     [FORM]       contact form endpoint (Formspree etc.)
     [BIO]        the About text lives in index.html, section #about
     [PHOTO]      adding a professional photo later
     [SKILLS]     technical skills
     [PROJECTS]   featured projects
     [EDUCATION]  education, experience and certifications
     [COLORS]     colours live in styles.css, at the top (:root)
   ===================================================================== */

const portfolioData = {
  name: "Blearta Dedushaj",
  initials: "BD",
  title: "Software Developer",
  location: "Prishtina, Kosovo",
  university: "Rochester Institute of Technology",

  /* [CONTACT] Replace null with your real details, in quotes:
       email:    "you@example.com"
       github:   "https://github.com/your-username"
       linkedin: "https://www.linkedin.com/in/your-profile"
     Every email/GitHub/LinkedIn button on the site updates automatically. */
  email: null,
  github: null,
  linkedin: null,

  /* [CV] 1. Put your PDF here: assets/documents/Blearta-Dedushaj-CV.pdf
          2. Change null to:     "assets/documents/Blearta-Dedushaj-CV.pdf"
     All "Download CV" buttons then work. While this is null they show
     an "unavailable" state instead of downloading an empty file. */
  cvPath: null,

  /* [FORM] The site is static, so messages need a form service.
     With Formspree (https://formspree.io): create a form, copy its
     endpoint and paste it here, e.g. "https://formspree.io/f/abcdwxyz".
     The endpoint is public by design: never put a secret API key here.
     While this is null the form validates input but clearly says it is
     in preview mode and does NOT send anything. */
  formEndpoint: null,

  /* [PHOTO] To use a photo instead of the hero sphere later, add the file
     (e.g. assets/images/blearta.jpg) and set:
       photo: { src: "assets/images/blearta.jpg", alt: "Portrait of Blearta Dedushaj" }
     Leave null to keep the interactive sphere. */
  photo: null,

  /* [SKILLS] SAMPLE DATA — not yet confirmed.
     Set skillsConfirmed to true once the list below reflects your real
     skills; the "sample" note on the site then disappears.
     To add a skill: add { name, icon, color } to a group.
       - icon:  file name (without .svg) in assets/icons/tech/
                Free icons: https://simpleicons.org (download the SVG).
                Leave icon out to show a simple text badge instead.
       - color: the brand colour shown on hover.
     Reorder items or whole groups by moving them in the array. */
  skillsConfirmed: false,
  skills: [
    {
      group: "Frontend Development",
      items: [
        { name: "HTML5", icon: "html5", color: "#E34F26" },
        { name: "CSS3", icon: "css3", color: "#2D8CD9" },
        { name: "JavaScript", icon: "javascript", color: "#F7DF1E" },
        { name: "React", icon: "react", color: "#61DAFB" },
        { name: "TypeScript", icon: "typescript", color: "#4A90E2" }
      ]
    },
    {
      group: "Backend Development",
      items: [
        { name: "Node.js", icon: "nodedotjs", color: "#6CC24A" },
        { name: "Python", icon: "python", color: "#FFD43B" },
        { name: "PHP", icon: "php", color: "#8F93D2" }
      ]
    },
    {
      group: "Databases",
      items: [
        { name: "MySQL", icon: "mysql", color: "#5E97C4" },
        { name: "PostgreSQL", icon: "postgresql", color: "#6B8FE8" },
        { name: "MongoDB", icon: "mongodb", color: "#47A248" }
      ]
    },
    {
      group: "Tools & Technologies",
      items: [
        { name: "Git", icon: "git", color: "#F05032" },
        { name: "GitHub", icon: "github", color: "#F8FAFC" },
        { name: "VS Code", icon: "visualstudiocode", color: "#23A9F2" },
        { name: "Figma", icon: "figma", color: "#F24E1E" },
        { name: "Vercel", icon: "vercel", color: "#F8FAFC" }
      ]
    }
  ],

  /* [PROJECTS] The four projects below are FICTIONAL CONCEPTS used for
     layout. `concept: true` labels them as concepts on the site.
     To add a real project, copy one block and edit it:
       id        unique short id, no spaces
       title     project name
       category  label shown on the card
       filter    one of: "web", "ecommerce", "dashboard", "platform"
       summary   one or two sentences for the card
       overview  longer text shown in the project window (optional)
       tech      list of technologies
       github    repo URL or null  (null hides the GitHub button)
       live      demo URL or null  (null hides the live demo button)
       preview   built-in illustration: "kanban", "shop", "analytics", "devspace"
       image     OPTIONAL screenshot instead of the illustration, e.g.
                 { src: "assets/projects/nexus.webp", alt: "Nexus dashboard" }
                 (recommended size 1600x1000, WebP or JPG)
       concept   true = shows a "Concept" label; set false for real work */
  projects: [
    {
      id: "nexus",
      title: "Nexus",
      category: "Web Application",
      filter: "web",
      summary: "A modern project management dashboard designed to simplify workflows, organize tasks, and improve team collaboration.",
      overview: "Nexus explores how a project management tool can stay calm while a team gets busy. The concept centers on a board where tasks, owners and deadlines are readable at a glance, with collaboration built into each card instead of hidden in separate screens.",
      tech: ["React", "JavaScript", "Node.js", "MongoDB"],
      github: null,
      live: null,
      preview: "kanban",
      image: null,
      concept: true
    },
    {
      id: "forma",
      title: "Forma",
      category: "E-Commerce",
      filter: "ecommerce",
      summary: "A minimalist online shopping experience focused on intuitive navigation, product discovery, and responsive design.",
      overview: "Forma is a concept for a store that gets out of the way of its products. Clear categories, generous imagery and a short path from browsing to checkout are the core ideas, designed mobile-first.",
      tech: ["HTML", "CSS", "JavaScript", "PHP", "MySQL"],
      github: null,
      live: null,
      preview: "shop",
      image: null,
      concept: true
    },
    {
      id: "orbit",
      title: "Orbit",
      category: "Dashboard",
      filter: "dashboard",
      summary: "An interactive analytics dashboard that transforms complex data into clear and accessible visual insights.",
      overview: "Orbit is a concept for turning dense data into a few honest charts. Each view answers one question, with accessible colors, readable labels and filters that never hide where the numbers come from.",
      tech: ["React", "TypeScript", "Chart.js"],
      github: null,
      live: null,
      preview: "analytics",
      image: null,
      concept: true
    },
    {
      id: "devspace",
      title: "DevSpace",
      category: "Developer Platform",
      filter: "platform",
      summary: "A developer-focused platform for organizing resources, sharing ideas, and discovering useful technical content.",
      overview: "DevSpace is a concept for a shared home for the links, snippets and notes developers collect. Content is organised by topic and tagged by technology so useful material is easy to find again and pass on.",
      tech: ["JavaScript", "Node.js", "PostgreSQL"],
      github: null,
      live: null,
      preview: "devspace",
      image: null,
      concept: true
    }
  ],

  /* Labels for the project filter buttons. Keys match project `filter`. */
  projectFilters: [
    { key: "all", label: "All" },
    { key: "web", label: "Web Applications" },
    { key: "ecommerce", label: "E-Commerce" },
    { key: "dashboard", label: "Dashboards" },
    { key: "platform", label: "Platforms" }
  ],

  /* [EDUCATION] Timeline entries, newest first. Any field left null is
     simply not shown, so nothing empty ever appears on the page.
     You can add work experience or certifications as extra entries:
       { type: "Experience", title: "Company", subtitle: "Role",
         period: "2025 — Present", text: "What you did." }
       { type: "Certification", title: "Certificate name",
         subtitle: "Issuer", period: "2026", text: null } */
  education: [
    {
      type: "Education",
      title: "Rochester Institute of Technology",
      short: "RIT",
      status: "Graduate",
      degree: null,       // e.g. "Bachelor of Science"
      field: null,        // e.g. "Software Engineering"
      period: null,       // e.g. "2021 — 2025"
      text: "My time at RIT helped shape the way I approach challenges, develop ideas, and continue learning as a software developer."
    }
  ]
};
