/*
  THE HUMAN ARCHIVE — content file
  ---------------------------------
  This is the only file you need to edit to change what the body contains.

  REGIONS are places on the body. Each has:
    id       short ascii id, used in links like  #mind
    name     what visitors see
    system   which biological system it belongs to (see SYSTEMS)
    line     one sentence that says what lives here
    at       [x, y, z] position on the figure (feet at y=0, top of head ~1.8, +z is the front)
    view     [x, y, z] direction the camera looks from when it flies here
    dist     how close the camera gets

  NODES are the things inside the body: research, projects, stories, photos, writing, ideas.
    id       short ascii id, used in links like  #neuro-oncology
    region   the region id it lives in
    kind     research | project | venture | story | photo | writing | idea | milestone
    year     free text, e.g. "2025" or "2023 to now"
    title, summary   text
    body     optional longer text (paragraphs separated by a blank line)
    links    ids of other nodes this one connects to. Links are shown both ways.
    tags     free words
    media    optional list of { src: "photos/x.jpg", caption: "..." } (put files next to index.html)
    url      optional external link
    embed    optional page of your own (an .html file next to index.html) that opens full screen inside the archive
    embedLabel  button text for the embed

  Everything below is SAMPLE content that sketches the shape of the archive.
  Replace titles and summaries with your real work.
*/
window.ARCHIVE = {
  owner: "Sawyer",
  sample: true,

  SYSTEMS: {
    nervous:     { name: "Nervous system",     color: "#7fe7ff", about: "How I think: research, questions, obsessions" },
    genome:      { name: "Genome",             color: "#ffc26b", about: "What I'm made of: genetics, biology, precision health" },
    circulatory: { name: "Circulatory system", color: "#ff5f7a", about: "What drives me: people, values, causes" },
    respiratory: { name: "Respiratory system", color: "#9bf0c8", about: "Rhythm and recovery: sport, music, play" },
    digestive:   { name: "Digestive system",   color: "#ffa36b", about: "What I take in: books, ideas, food" },
    skeletal:    { name: "Skeleton",           color: "#e9e4ff", about: "Foundations: education and formative moments" },
    immune:      { name: "Immune system",      color: "#b6ff7a", about: "Resilience: setbacks and what they taught me" },
    muscular:    { name: "Hands and muscle",   color: "#ffd9a8", about: "What I build and make" },
    sensory:     { name: "Senses",             color: "#c9b8ff", about: "How I see and say things" },
    marrow:      { name: "Marrow",             color: "#ff8fd0", about: "Stem cells: ideas that could become anything" }
  },

  REGIONS: [
    { id: "mind",     name: "Mind",          system: "nervous",     at: [0, 1.69, 0],        view: [0.5, 0.25, 1],   dist: 0.8, line: "Neuroscience, neuro-oncology and the questions I can't stop asking." },
    { id: "eyes",     name: "Eyes",          system: "sensory",     at: [0.035, 1.635, 0.095], view: [0.15, 0.05, 1],  dist: 0.5, line: "Photography, design and the way I notice things." },
    { id: "voice",    name: "Voice",         system: "sensory",     at: [0, 1.5, 0.045],     view: [0.3, 0.1, 1],    dist: 0.55, line: "Essays, talks and the things I've said out loud." },
    { id: "heart",    name: "Heart",         system: "circulatory", at: [0.035, 1.29, 0.055], view: [-0.3, 0.1, 1],  dist: 0.62, line: "The people, values and causes that keep everything moving." },
    { id: "lungs",    name: "Lungs",         system: "respiratory", at: [-0.085, 1.31, 0.03], view: [-0.6, 0.15, 1], dist: 0.7, line: "Sport, music and the rhythms that let me recover." },
    { id: "immune",   name: "Lymph",         system: "immune",      at: [0.165, 1.36, 0.0],  view: [1, 0.1, 0.6],   dist: 0.6, line: "Setbacks, failures and what they built in me." },
    { id: "gut",      name: "Gut",           system: "digestive",   at: [0, 1.06, 0.07],     view: [0.2, 0.05, 1],   dist: 0.7, line: "Books, ideas and food: everything I've taken in." },
    { id: "spine",    name: "Spine",         system: "skeletal",    at: [0, 1.2, -0.075],    view: [0.4, 0.1, -1],   dist: 0.85, line: "Education and the formative moments that hold the rest up." },
    { id: "hands",    name: "Hands",         system: "muscular",    at: [-0.315, 0.75, 0.02], view: [-0.6, 0.1, 1],  dist: 0.55, line: "Lab work, code and things I've built." },
    { id: "marrow",   name: "Marrow",        system: "marrow",      at: [0.105, 0.68, 0.03], view: [0.6, 0.1, 1],    dist: 1.05, line: "Stem-cell ideas: ventures that haven't decided what they'll become." },
    { id: "feet",     name: "Feet",          system: "skeletal",    at: [-0.1, 0.05, 0.09],  view: [-0.4, 0.4, 1],   dist: 0.7, line: "Places I've been and where I'm heading next." },
    { id: "genome",   name: "Genome",        system: "genome",      at: [0.62, 1.0, 0],      view: [-0.25, 0.1, 1],   dist: 2.1, line: "Genetics, nutrigenomics and precision health." }
  ],

  NODES: [
    // Mind
    { id: "neuro-oncology", region: "mind", kind: "research", year: "2024 to now",
      title: "Neuro-oncology research",
      summary: "The research question, the lab, what you did and what you found. This is the anchor of the nervous system.",
      body: "Use this space for the story of the work: why brain tumours, what the open question was, which methods you used and what you'd do next.\n\nAdd figures or a poster as media, and a link to a paper or preprint if there is one.",
      links: ["precision-medicine", "first-lab", "oncology-venture"], tags: ["neuroscience", "oncology", "research"] },
    { id: "how-brains-work", region: "mind", kind: "story", year: "",
      title: "How I got hooked on the brain",
      summary: "The moment neuroscience stopped being a subject and became an obsession.",
      links: ["neuro-oncology", "reading-list"], tags: ["neuroscience", "origin"] },
    { id: "open-questions", region: "mind", kind: "idea", year: "",
      title: "Questions I'm still asking",
      summary: "A running list of the problems you think about in the shower. Visitors can see how your mind moves.",
      links: ["how-brains-work", "personal-genome"], tags: ["ideas"] },

    // Genome
    { id: "precision-medicine", region: "genome", kind: "research", year: "",
      title: "Precision medicine",
      summary: "Why treatment should fit the patient's biology, and the work you've done towards that.",
      links: ["neuro-oncology", "nutrigenomics", "oncology-venture"], tags: ["genomics", "medicine"] },
    { id: "nutrigenomics", region: "genome", kind: "research", year: "",
      title: "Nutrigenomics and athletic performance",
      summary: "Can nutrigenomics optimise athletic performance through personalised nutrition? A literature review for Current Issues in Food and Nutrition, built as an interactive journey down the digestive tract.",
      body: "Hypothesis: athletes who follow nutrition tailored to their genetic profiles will show better endurance, strength and performance than athletes on generic recommendations.\n\nThree studies carry the argument. CYP1A2 and HTR2A genotypes shape how much caffeine helps a 10 km cycling time trial, with the strongest benefit in fast metabolisers who also carry HTR2A CC. The MCT1 A1470T polymorphism changes lactate and potassium responses to caffeine during resistance exercise. HFE risk genotypes, linked to iron regulation, were associated with faster 10 km times and higher VO2peak in male athletes.\n\nConclusion: genetic variation strongly influences ergogenic responses, recovery and nutrient availability, so personalised strategies can beat one-size-fits-all guidelines, with real practical and ethical questions still to answer.",
      embed: "works/nutrigenomics-athletic-performance.html",
      embedLabel: "Open the interactive presentation",
      links: ["precision-medicine", "food-experiments", "nutrition-venture", "sport"], tags: ["nutrigenomics", "sports nutrition", "CYP1A2", "HTR2A", "MCT1", "HFE", "caffeine"] },
    { id: "personal-genome", region: "genome", kind: "story", year: "",
      title: "Reading my own code",
      summary: "An optional, personal entry: what you learned (or chose not to learn) from your own biology.",
      links: ["nutrigenomics", "open-questions"], tags: ["genetics", "personal"] },

    // Eyes
    { id: "photo-series", region: "eyes", kind: "photo", year: "",
      title: "Photography",
      summary: "A series of photographs. Add images to media and they appear here as a gallery.",
      links: ["places", "how-i-design"], tags: ["photography"] },
    { id: "how-i-design", region: "eyes", kind: "story", year: "",
      title: "How I design things",
      summary: "Your taste, your references, and a few things you've made look good.",
      links: ["software", "photo-series"], tags: ["design"] },

    // Voice
    { id: "essays", region: "voice", kind: "writing", year: "",
      title: "Essays",
      summary: "Longer pieces of writing. Each can be its own node, linked to the research it came from.",
      links: ["open-questions", "reading-list"], tags: ["writing"] },
    { id: "talk", region: "voice", kind: "writing", year: "",
      title: "A talk I gave",
      summary: "Slides, a recording or a transcript of something you presented.",
      links: ["neuro-oncology", "essays"], tags: ["speaking"] },

    // Heart
    { id: "people", region: "heart", kind: "story", year: "",
      title: "People who shaped me",
      summary: "Mentors, family, friends. The circulatory system carries them everywhere else.",
      links: ["first-lab", "setback"], tags: ["people"] },
    { id: "causes", region: "heart", kind: "story", year: "",
      title: "Causes I care about",
      summary: "Volunteering, advocacy, communities. Why patients matter to the research.",
      links: ["neuro-oncology", "people"], tags: ["values"] },

    // Lungs
    { id: "sport", region: "lungs", kind: "story", year: "",
      title: "Sport and training",
      summary: "What you play, how you train, what it taught you about discipline.",
      links: ["setback", "places"], tags: ["sport"] },
    { id: "music", region: "lungs", kind: "story", year: "",
      title: "Music",
      summary: "What you play or listen to, and when.",
      links: ["sport"], tags: ["music"] },

    // Immune
    { id: "setback", region: "immune", kind: "story", year: "",
      title: "Something that didn't work",
      summary: "An honest failure and the antibodies it left behind. Visitors remember these.",
      links: ["sport", "oncology-venture", "people"], tags: ["resilience"] },

    // Gut
    { id: "reading-list", region: "gut", kind: "writing", year: "",
      title: "What I'm reading",
      summary: "Books and papers that changed how you think, each linked to where it shows up in your work.",
      links: ["how-brains-work", "essays"], tags: ["books"] },
    { id: "food-experiments", region: "gut", kind: "project", year: "",
      title: "Food experiments",
      summary: "Cooking, diets or n-of-1 experiments that connect to the nutrigenomics work.",
      links: ["nutrigenomics", "nutrition-venture"], tags: ["food", "nutrition"] },

    // Spine
    { id: "education", region: "spine", kind: "milestone", year: "",
      title: "Education",
      summary: "Schools, programmes and courses as vertebrae: one structure, read from the bottom up.",
      links: ["first-lab", "how-brains-work"], tags: ["education"] },
    { id: "first-lab", region: "spine", kind: "milestone", year: "",
      title: "First time in a lab",
      summary: "The formative experience that set the direction of everything else.",
      links: ["neuro-oncology", "education", "people"], tags: ["formative"] },

    // Hands
    { id: "biotech", region: "hands", kind: "project", year: "2026",
      title: "Biotech project: PrepSphere website",
      summary: "The project website for PrepSphere, a reusable device that preps the injection site and vial in one press, built to present the concept, the research behind it and a critical look at whether it can work.",
      body: "The website is where the device gets made tangible: how it works, who it is for, and a sourced feasibility analysis that tests its own assumptions.\n\nThe venture itself lives in the Marrow.",
      embed: "works/prepsphere.html",
      embedLabel: "Open the PrepSphere website",
      links: ["prepsphere", "software", "how-i-design"], tags: ["biotech", "medical device", "web"] },
    { id: "software", region: "hands", kind: "project", year: "",
      title: "Things I've coded",
      summary: "Software, models and tools. Link to the repositories.",
      links: ["biotech", "how-i-design"], tags: ["code"] },

    // Marrow
    { id: "oncology-venture", region: "marrow", kind: "venture", year: "",
      title: "Venture idea: precision oncology",
      summary: "The entrepreneurial idea that grew out of the research: the problem, the wedge, what you've tested.",
      links: ["neuro-oncology", "precision-medicine", "biotech", "next"], tags: ["venture", "oncology"] },
    { id: "prepsphere", region: "marrow", kind: "venture", year: "2026",
      title: "PrepSphere",
      summary: "Built for the at-home peptide boom: a reusable, palm-sized sphere that replaces single-use alcohol prep pads. One press preps the injection site and the vial stopper with a metered puff of disinfectant gas. Zero wipe waste.",
      body: "Designed first for people injecting GLP-1s and other peptides at home, with clinics as a second market. A soft dome seals against the skin and the vial docks into the top. One press releases a metered dose of vaporised hydrogen peroxide that preps both surfaces in one cycle.\n\nAn AI layer adds sensor-verified dosing, adaptive cycles, adherence and site-rotation logging, and a waste and carbon dashboard.\n\nThe closest prior art is a BD patent (priority 2019) for a light-based pen cap that has not reached the market. PrepSphere is at the concept and research stage.",
      embed: "works/prepsphere.html",
      embedLabel: "Open the PrepSphere project page",
      links: ["precision-medicine", "biotech", "next"], tags: ["medical device", "health tech", "peptides", "GLP-1", "sustainability", "injection", "AI"] },
    { id: "equinox-nightshift", region: "marrow", kind: "venture", year: "2026",
      title: "Equinox Nightshift",
      summary: "A speculative concept: what if Equinox opened late for the people who work while the city sleeps, from nurses and doctors to hospitality and nightlife workers? Told as an immersive campaign site.",
      body: "Night-shift workers finish when gyms are closed, yet they are the people who most need training, recovery and a reset. Equinox Nightshift imagines late-night sessions built around the end of a shift, with proposed pilot zones across New York.\n\nAn independent concept by Sawyer. It is not an official Equinox product and is not affiliated with or endorsed by Equinox. Prices, hours, partnerships and feasibility are proposals that still need validating.",
      embed: "works/equinox-nightshift/index.html",
      embedLabel: "Open the campaign site",
      links: ["sport", "prepsphere", "next"], tags: ["venture", "fitness", "night shift", "healthcare workers", "brand concept"] },
    { id: "nutrition-venture", region: "marrow", kind: "venture", year: "",
      title: "Venture idea: personalised nutrition",
      summary: "A second stem cell: what a nutrigenomics company could look like.",
      links: ["nutrigenomics", "food-experiments", "next"], tags: ["venture", "nutrition"] },

    // Feet
    { id: "places", region: "feet", kind: "photo", year: "",
      title: "Places",
      summary: "Where you've lived, studied, travelled and worked.",
      links: ["photo-series", "sport"], tags: ["travel"] },
    { id: "next", region: "feet", kind: "idea", year: "Next",
      title: "Where I'm heading",
      summary: "Ambitions and the next five years. The last step of most pathways through the body.",
      links: ["oncology-venture", "nutrition-venture", "open-questions"], tags: ["ambition"] }
  ]
};
