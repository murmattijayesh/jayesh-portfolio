/*
 * All the words on the site live here — edit this file, not the HTML.
 * Source: https://mechatron-team.vercel.app (Jayesh's existing portfolio), pulled 2026-10-07.
 */
window.PORTFOLIO = {
  name: "Jayesh Murmatti",
  firstName: "Jayesh",
  role: "Mechanical Design & Automation Engineer",
  company: "Aeron Systems",
  location: "Pune, India",
  kicker: "Mechanical Design × Automation × Engineering Software",
  tagline: "I build the tools that make mechanical design faster.",
  intro:
    "I'm Jayesh — a Mechanical Design & Automation Engineer at Aeron Systems, Pune. I design production hardware, then automate the repetitive parts of engineering with CAD APIs, code and custom SolidWorks add-ins.",

  /*
   * Scroll story. `from`/`to` are scroll progress (0..1) through the video section.
   * The 272-frame sequence (clip-b then clip-a) maps to progress like this:
   *   0.00–0.38  reclined in the chair, book over his face (resting)
   *   0.38–0.50  drops the book and spins the chair round to the desk
   *   0.50–0.62  settles in, headphones on, back to camera ("I'M HERE" tee)
   *   0.62–1.00  camera orbits the workstation: code on one monitor, CAD on the other, rovers on the desk
   */
  chapters: [
    { from: 0.0, to: 0.24, eyebrow: "Jayesh Murmatti", title: "Off the clock.", body: "Mechanical Design & Automation Engineer · Pune" },
    { from: 0.24, to: 0.4, eyebrow: "01 — The question", title: "“Why are we doing this by hand?”", body: "If the computer can do it, the computer should do it." },
    { from: 0.38, to: 0.52, eyebrow: "02 — Spin up", title: "Spin up.", body: "Requirement in. Engineering out." },
    { from: 0.5, to: 0.64, eyebrow: "03 — Headphones on", title: "World off.", body: "SolidWorks API. VBA. Python. Custom add-ins." },
    { from: 0.64, to: 0.82, eyebrow: "04 — Locked in", title: "Locked in.", body: "Automate the repetitive. Standardise the predictable. Keep engineering judgment where it matters." },
    { from: 0.82, to: 1.0, eyebrow: "05 — The work", title: "I build the tools that make mechanical design faster.", body: "Scroll on for the work." },
  ],

  stats: [
    { value: "60–80%", label: "Target cut in repetitive GA drawing effort" },
    { value: "5", label: "Product families supported at Aeron Systems" },
    { value: "3", label: "CAD platforms — SolidWorks, CATIA, Fusion 360" },
    { value: "2024", label: "Building production hardware since" },
  ],

  differentiator: {
    eyebrow: "The differentiator",
    title: "I automate engineering workflows, not just CAD commands.",
    body: "Most design work repeats the same sequence by hand. I turn that sequence into a structured, repeatable workflow — so engineering judgment goes where it matters.",
    manual: ["Requirement", "Engineer", "CAD", "CAD", "CAD", "Drawing", "Review", "Changes", "Drawing"],
    automated: ["Requirement", "Input form", "Automation", "CAD + Drawing", "Review"],
  },

  about: {
    heading: "I design hardware — and then I engineer the way it gets designed.",
    paragraphs: [
      "I'm a Mechanical Design Engineer at Aeron Systems in Pune, taking products from first requirement to engineering release: 3D CAD, assemblies, GA and detail drawings, BOMs, GD&T, DFM/DFA and prototype validation across five product families.",
      "Along the way I kept asking one question — “why are we doing this by hand if the computer can do it?” The answer became my edge: SolidWorks automation that drives repetitive GA drawing work from structured inputs, and in-built SolidWorks add-ins that bring drawing review and design checks straight into the CAD workflow.",
      "Today I work where mechanical engineering meets software: CAD APIs, automation and AI applied to real design problems. The goal is simple — engineers spend less time repeating tasks and more time doing engineering.",
    ],
  },

  // Featured work (links go to the full case studies on the existing site)
  projects: [
    {
      title: "GA Drawing Automation",
      year: "SolidWorks · API · VBA",
      summary:
        "A SolidWorks automation workflow that turns structured requirement data and an automation form into General Arrangement drawing output — targeting a 60–80% reduction in repetitive GA drawing effort.",
      tags: ["SolidWorks API", "VBA", "Engineering workflow"],
      metric: "60–80% target effort reduction",
      link: "https://mechatron-team.vercel.app/work/ga-drawing-automation",
    },
    {
      title: "Mech AI Suite",
      year: "SolidWorks add-in · Drawing review",
      summary:
        "An engineering drawing review and design productivity toolkit, built around in-built SolidWorks add-ins, that moves drawing checks from manual inspection to software-assisted review.",
      tags: ["SolidWorks add-in", "Drawing review", "Engineering AI"],
      metric: "Native to the CAD workflow",
      link: "https://mechatron-team.vercel.app/work/mech-ai-suite",
    },
    {
      title: "Product Development at Aeron Systems",
      year: "Industrial · IoT · Renewable-energy monitoring",
      summary:
        "Mechanical design across five product families for industrial, IoT and renewable-energy monitoring — from requirements to 3D CAD, drawings, BOMs, DFM/DFA and engineering release.",
      tags: ["SolidWorks", "GD&T", "DFM / DFA"],
      metric: "5 product families",
      link: "https://mechatron-team.vercel.app/work/product-development-aeron",
    },
    {
      title: "Configurable CAD Automation Platform",
      year: "Web → Backend → SolidWorks → PDF / STEP / BOM",
      summary:
        "An end-to-end workflow connecting a web requirements form to SolidWorks automation and automated engineering deliverables — without relying on DriveWorks.",
      tags: ["Python", "SolidWorks API", "Web"],
      metric: "In progress — bridge built",
      link: "https://mechatron-team.vercel.app/work/configurable-cad-automation-platform",
    },
  ],

  cadViewer: {
    sectionLabel: "Interactive CAD",
    title: "Explore the headphone assembly.",
    description: "A full 3D view of the assembly. Drag to rotate, pan to inspect details and zoom in for a closer look.",
    initialStatus: "The interactive 3D model will load when this section is opened.",
    canvasLabel: "Interactive 3D headphone assembly model",
    hint: "Drag to rotate · Right-drag to pan · Scroll to zoom",
    loading: "Loading 3D model…",
    ready: "Interactive model ready",
    error: "The interactive model could not be loaded.",
    reset: "Reset view",
  },

  moreProjects: [
    { title: "CubeSat Structural FEA", note: "Static, modal & buckling in Ansys — safety factors 5.4 to 15", link: "https://mechatron-team.vercel.app/work/cubesat-structural-fea-analysis" },
    { title: "NACA Airfoil Optimisation", note: "Genetic algorithm in MATLAB, CFD-validated — 200% lift increase", link: "https://mechatron-team.vercel.app/work/naca-airfoil-optimization-genetic-algorithm" },
    { title: "Solenoid Thermal Analysis", note: "Steady-state multi-material thermal FEA in Ansys", link: "https://mechatron-team.vercel.app/work/solenoid-steady-state-thermal-analysis" },
    { title: "1D FEA of a Planar Truss", note: "Member forces under a 90 kN load in Ansys", link: "https://mechatron-team.vercel.app/work/planar-truss-1d-fea-analysis" },
    { title: "Pneumatic Cylinder Cover FEA", note: "Stress, strain and deformation under operating pressure", link: "https://mechatron-team.vercel.app/work/pneumatic-cylinder-cover-fea" },
    { title: "Bench Vice — CAD & Assembly", note: "Fusion 360 parts, constrained assembly and BOM", link: "https://mechatron-team.vercel.app/work/bench-vice-cad-design" },
    { title: "Brain Tumour Detection (ML)", note: "Supervised learning on MRI scans with a MATLAB GUI", link: "https://mechatron-team.vercel.app/work/brain-tumor-detection-machine-learning" },
    { title: "Arduino Bluetooth Smart Car", note: "Four-wheel drive, phone-controlled over Bluetooth", link: "https://mechatron-team.vercel.app/work/arduino-bluetooth-smart-car" },
    { title: "Home IoT & Automation", note: "Arduino, Raspberry Pi, relays and Google Home", link: "https://mechatron-team.vercel.app/work/home-iot-automation" },
  ],

  process: [
    { title: "Identify", body: "Find repetitive or error-prone engineering activities." },
    { title: "Structure", body: "Turn requirements and engineering rules into structured inputs." },
    { title: "Automate", body: "Use CAD APIs, code and engineering logic to remove repeat work." },
    { title: "Validate", body: "Verify the automated output still meets engineering requirements." },
    { title: "Improve", body: "Measure the workflow and keep refining the automation." },
  ],

  experience: [
    {
      company: "Aeron Systems",
      role: "Mechanical Design Engineer · Pune, India",
      when: "Sept 2024 – Present",
      points: [
        "Mechanical design and product development for industrial, IoT and renewable-energy monitoring products — components, assemblies and enclosures in SolidWorks.",
        "Contributed across five product families: assemblies, drawings, BOMs, documentation, design changes and engineering release.",
        "Developed a SolidWorks automation workflow for repetitive GA drawing activities, driven by structured requirement data and an automation form — targeting a 60–80% reduction in repetitive drawing effort.",
        "Built in-built SolidWorks add-ins and engineering utilities for drawing review, design checks and workflow assistance, plus VBA macros for drawing creation and BOM export.",
        "Applied GD&T, DFM/DFA and drawing-quality checks in design reviews; supported prototype development and validation with electronics and manufacturing teams.",
      ],
    },
    {
      company: "Haimer",
      role: "Trainee Service Engineer",
      when: "Nov 2021 – May 2022",
      points: [
        "Tracked inventory and the flow of machine parts for tool-changing and tool-presetting machines.",
        "Ran inventory checks and kept parts documentation accurate for service operations.",
        "Helped prepare exhibitions and presented the company's machinery to prospective clients.",
      ],
    },
  ],

  education: [
    { school: "Modern Education Society's College of Engineering, Pune", detail: "B.E. Mechanical Engineering, Honours in 3D Printing · Final-year SGPA 9.00 · CGPA 8.36", when: "2021–2024" },
    { school: "Cusrow Wadia Institute of Technology, Pune", detail: "Diploma in Mechanical Engineering · 97.35% aggregate", when: "2018–2021" },
  ],

  skills: [
    { group: "CAD Automation", items: ["SolidWorks API", "VBA", "Python", "Custom add-ins", "Drawing automation", "Workflow automation"] },
    { group: "Mechanical Design", items: ["SolidWorks", "CATIA", "Fusion 360", "Sheet metal", "Surfacing", "Advanced assemblies"] },
    { group: "Design Practice", items: ["GD&T", "DFM / DFA", "DFMEA", "Design reviews", "Engineering release"] },
    { group: "Simulation & Analysis", items: ["Ansys", "FEA", "CFD fundamentals", "MATLAB"] },
    { group: "Hardware & IoT", items: ["Arduino", "Raspberry Pi", "Sensors", "Motor control"] },
  ],

  contact: {
    heading: "Let's make engineering faster.",
    body: "Open to design automation, CAD automation and product development roles — and to conversations about engineering tools.",
    email: "murmattijayesh@gmail.com",
    links: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/jayesh-murmatti-450851177/" },
      { label: "GitHub", url: "https://github.com/murmattijayesh" },
      { label: "Full case studies", url: "https://mechatron-team.vercel.app/work" },
    ],
  },

  /*
   * Featured case study — the Oct 2026 build. Every claim was checked against the project's code, logs and
   * test output (the evidence notes are kept privately, outside this folder). Wording is deliberately exact:
   * keep "not yet deployed" etc. until those things are true.
   */
  caseStudy: {
    badge: "Latest build · October 2026",
    title: "Mech AI Suite",
    year: "October 2026",
    role: "Mechanical Design Engineer — I defined the goals, chose between design options and tested every build in SOLIDWORKS. Code written with Claude Code (AI-assisted) under my direction.",
    oneLiner:
      "One SOLIDWORKS add-in, two tabs: a drawing reviewer that checks a drawing against ten rule classes, and a control panel for the GA automation that turns structured orders into labelled installation-drawing PDFs.",
    problem:
      "Every installation needs its own General Arrangement drawing set — pole, sensors, mounting heights, labels — and drafting each one by hand is slow and repetitive. Drawing checks were manual too, so errors like an impossible tolerance or a balloon with no matching BOM row depended on the checker noticing them.",
    solution:
      "The Review tab runs a checker's rule list over the open drawing and is built so it can never change engineering data. The GA tab starts, stops and monitors a cloud bridge, so a web ordering portal can request drawings from an on-site CAD workstation that only ever makes outbound connections. Underneath, the drawing pipeline already turns validated orders into labelled multi-sheet PDFs.",
    demo: {
      eyebrow: "Work in progress · working demo",
      title: "GA drawing generation & layout restructuring",
      description:
        "Work in progress: the current workflow generates a GA drawing, removes unnecessary drawing elements, and arranges the remaining views into a cleaner sheet layout.",
      src: "assets/video/mech-ai-suite-drawing-generation.mp4",
      ariaLabel: "Work-in-progress video showing GA drawing generation and layout restructuring in the Mech AI Suite interface.",
    },
    howItWorks: [
      "An order arrives as validated, structured parameters — never as code.",
      "One order contract checks it and writes the input file the SOLIDWORKS macro reads.",
      "SOLIDWORKS builds the assembly with mates and lays out a multi-sheet GA drawing.",
      "A macro labels each view, with leaders anchored to model faces, and exports the PDF.",
      "The Review tab checks drawings against 10 rule classes; a safety gate refuses any change to engineering data.",
    ],
    highlights: [
      "Ran the rule-based review, extraction included, on a 10-sheet drawing in 670 ms — 25 views, 783 annotations and 9 tables read.",
      "Mistake-proof by design: anything classed as engineering data is refused with no override. The only allowed edit is a spelling fix, and it needs a single-use approval that expires in 5 minutes.",
      "Placed 45 of 45 component labels across 5 view sheets with zero failures. Leaders anchor to model faces, and in a rebuild test all 43 labels kept them.",
      "Removed a redundant whole-drawing rebuild that took about 11 of every 15 minutes of the label pass, and cut estimated COM calls per drawing from ~60,000 to ~1,600 — call storms that had repeatedly crashed SOLIDWORKS.",
      "Designed an outbound-only bridge so a cloud portal can order drawings from an on-site CAD PC with no inbound port. Unit-tested against simulated cloud services; not yet deployed.",
      "549 automated tests (546 passing, 3 skipped) in the Python GA package run with SOLIDWORKS closed. The C# add-in builds clean with warnings as errors and passes 11/11 built-in self-checks.",
    ],
    stack: ["SOLIDWORKS 2022 API", "C# / .NET add-in", "Windows Forms", "Python", "pywin32", "VBA", "JSON Schema", "pytest", "Cloud message queue", "Claude Code (AI-assisted)"],
    metrics: [
      { value: "670 ms", label: "Rule-based review of a 10-sheet drawing, extraction included" },
      { value: "10", label: "Drawing-check rule classes" },
      { value: "45 / 45", label: "Component labels placed across 5 view sheets" },
      { value: "549", label: "Automated tests in the Python GA package" },
    ],
    status:
      "Status: the Review add-in is installed and running in SOLIDWORKS 2022. The GA pipeline produces PDFs end to end for test orders. The cloud bridge is built and unit-tested, not yet deployed.",
  },
};
