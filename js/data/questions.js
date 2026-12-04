// ---------------------------------------------------------------------------
// QUESTION BANK — DSGN 1358 final review
// ---------------------------------------------------------------------------
// These are the 38 verified multiple-choice items from STUDY_GUIDE.md §11,
// rewritten into game format. They are cross-checked against the course
// readings and lectures; do not edit facts without updating the study guide.
//
//   prompt:      the question shown on the study terminal
//   choices:     array of answer strings (4 choices)
//   answer:      zero-based index of the correct choice
//   explanation: shown after the correct answer and saved in the Quiz Log
//   topic:       course module / theme label
//
// Quality rules (enforced by tools/validate-content.mjs):
//   - Keep choice lengths comparable; avoid making the correct answer the
//     much longer or more detailed option.
//   - Vary answer positions across the bank.
//
// IDs are stable: saves reference them. Add new IDs instead of renaming ones
// classmates may have answered.
// ---------------------------------------------------------------------------

export const QUESTIONS = {
  "q-hooks-class-access": {
    prompt:
      "In bell hooks's 'Design: A Happening Life,' what most strongly shapes what people learn to recognize as design?",
    choices: [
      "Class privilege and aesthetic access",
      "Functional performance and technical quality",
      "Professional certification and formal training",
      "New technology and changing materials",
    ],
    answer: 0,
    topic: "What Is Design?",
    explanation:
      "hooks argues that design culture is learned through class-inflected exposure—magazines, stores, homes, and everyday pedagogy—not through innate taste.",
  },
  "q-at-symbol": {
    prompt: "Ray Tomlinson's use of @ is a design act because he...",
    choices: [
      "Invented an entirely new punctuation mark for email",
      "Gave an existing symbol a new use and meaning",
      "Mass-produced a physical object for offices",
      "Created a museum object for display",
    ],
    answer: 1,
    topic: "What Is Design?",
    explanation:
      "Tomlinson repurposed an existing symbol to separate a user from a host in email. That change of function and meaning is the design act.",
  },
  "q-moma-intangible": {
    prompt: "MoMA's acquisition of @ suggests that design can include...",
    choices: [
      "Only physical objects and expensive artifacts",
      "Only named designers and famous studios",
      "Intangible things and acts of transformation",
      "Paintings, sculpture, and architecture only",
    ],
    answer: 2,
    topic: "What Is Design?",
    explanation:
      "The @ acquisition expanded design's boundaries to symbols, interfaces, systems, and acts of transformation—not just physical objects.",
  },
  "q-star-system": {
    prompt:
      "Denise Scott Brown's 'star system' critique argues that professional recognition can...",
    choices: [
      "Distribute credit evenly among all collaborators",
      "Reduce the importance of reputation",
      "Create healthy divisions of labor",
      "Obscure collaborative contributions to design",
    ],
    answer: 3,
    topic: "Who Designs?",
    explanation:
      "Scott Brown shows how architecture credits a single 'guru' while hiding the collaborative office labor—often women's work—behind the name.",
  },
  "q-acsa-pipeline": {
    prompt: "The ACSA 'Where Are My People?' series primarily documents...",
    choices: [
      "Underrepresentation across the architecture pipeline",
      "The cultural values that explain underrepresentation",
      "The irrelevance of demographics to practice",
      "The end of discrimination in architecture",
    ],
    answer: 0,
    topic: "Who Designs?",
    explanation:
      "The series tracks who enters, stays, teaches, and advances in architecture education and practice; it documents structural barriers, not individual deficits.",
  },
  "q-dreyfuss-users": {
    prompt:
      "Henry Dreyfuss's Model 302 → Model 500 → Princess shows a shift toward...",
    choices: [
      "Standardized production and lower prices",
      "Increasingly specific ideas about users",
      "Universal aesthetics and less research",
      "Less attention to human bodies",
    ],
    answer: 1,
    topic: "Design for Whom?",
    explanation:
      "Dreyfuss moved from a sculptural phone to ergonomic research to a phone aimed at a specific consumer demographic—each step imagines the user differently.",
  },
  "q-universal-design": {
    prompt: "Universal Design changes the problem by focusing on...",
    choices: [
      "Measuring bodies more precisely and on average",
      "Making separate products for disabled users",
      "Changing environments to accommodate difference",
      "Finding the average user and designing for them",
    ],
    answer: 2,
    topic: "Design for Whom?",
    explanation:
      "Universal Design shifts attention from fitting bodies to a statistical average toward changing environments so a wider range of people can use them.",
  },
  "q-williamson-paradox": {
    prompt:
      "Bess Williamson's paradox of Universal Design is that greater integration can...",
    choices: [
      "Make all products equally usable for everyone",
      "Remove all cultural assumptions from design",
      "Eliminate the need for specialized design",
      "Hide disability even as access expands",
    ],
    answer: 3,
    topic: "Design for Whom?",
    explanation:
      "Seamless access can make disability less visible while access improves—so inclusion can obscure the very difference it is meant to accommodate.",
  },
  "q-lupton-ucd": {
    prompt: "Ellen Lupton presents user-centered design as...",
    choices: [
      "One approach among several competing methods",
      "The only legitimate professional design method",
      "A complete replacement for ergonomics",
      "A way to remove users from the process",
    ],
    answer: 0,
    topic: "Design for Whom?",
    explanation:
      "Lupton historicizes user-centered design rather than treating it as the single correct method; it is one approach with its own assumptions and limits.",
  },
  "q-super-normal": {
    prompt: "'Super Normal' design is best described as...",
    choices: [
      "Cheap and entirely undesigned",
      "Consciously designed to feel ordinary and familiar",
      "Visually spectacular and deliberately attention-seeking",
      "Historically styled and nostalgic",
    ],
    answer: 1,
    topic: "Designing the Everyday",
    explanation:
      "Morrison and Fukasawa's Super Normal is a conscious achievement of familiarity—ordinary-looking design that fits everyday life without demanding attention.",
  },
  "q-marx-fetishism": {
    prompt:
      "Marx's commodity fetishism describes how the commodity form obscures...",
    choices: [
      "Individual consumer preferences",
      "The formal qualities of the object",
      "The social relations of production",
      "Differences between regional markets",
    ],
    answer: 2,
    topic: "Commodification & Labor",
    explanation:
      "Commodity fetishism makes value appear to belong to the thing itself, hiding the labor, ownership, and social relations that produced it.",
  },
  "q-manufactured-landscapes": {
    prompt:
      "Manufactured Landscapes shifts attention from isolated products to...",
    choices: [
      "Advertising campaigns and retail display",
      "Brand identity and corporate marketing",
      "Individual users and their daily habits",
      "Industrial landscapes and supply chains",
    ],
    answer: 3,
    topic: "Commodification & Labor",
    explanation:
      "Burtynsky's photographs reveal the extraction, factories, waste, and shipbreaking that finished commodities normally hide.",
  },
  "q-ocularcentrism": {
    prompt: "Ocularcentrism is the privileging of...",
    choices: [
      "Vision as the primary way of knowing",
      "Touch as the primary way of knowing",
      "Hearing over sight in design",
      "Smell and taste in spatial experience",
    ],
    answer: 0,
    topic: "The Senses",
    explanation:
      "Ocularcentrism treats sight as the main way of knowing and experiencing the world; the course asks what design looks like when other senses count too.",
  },
  "q-mau-live": {
    prompt: "Bruce Mau's 'Designing LIVE' argues that design should...",
    choices: [
      "Focus only on visual images and branding",
      "Move beyond vision to multisensory experience",
      "Prioritize technical function over experience",
      "Eliminate the body from the design process",
    ],
    answer: 1,
    topic: "The Senses",
    explanation:
      "Mau argues that design should start from lived, multisensory experience rather than being caged by the image alone.",
  },
  "q-hsu-air": {
    prompt: "Hsuan Hsu argues that air conditioning...",
    choices: [
      "Only cools objects and never affects people",
      "Has no social effects beyond comfort",
      "Conditions people by controlling the air",
      "Is equally available to all communities",
    ],
    answer: 2,
    topic: "Controlling the Interior",
    explanation:
      "Hsu treats AC as a system that conditions people by conditioning the air they inhabit, with uneven costs displaced onto other places.",
  },
  "q-shadow-places": {
    prompt: "Hsu's 'shadow places' are...",
    choices: [
      "Darkrooms used by museums for fragile artwork",
      "Unlit streets in wealthy neighborhoods and gated parks",
      "Abandoned buildings awaiting demolition",
      "Communities that absorb costs of distant comfort",
    ],
    answer: 3,
    topic: "Controlling the Interior",
    explanation:
      "Shadow places bear the environmental and social costs of comfort elsewhere—often poor and racialized communities that are out of sight.",
  },
  "q-data-selection": {
    prompt: "To say data are designed means that...",
    choices: [
      "Selection begins before visualization",
      "Visual style determines how data are collected",
      "Quantification removes all interpretation",
      "Raw data always have fixed categories",
    ],
    answer: 0,
    topic: "Data",
    explanation:
      "Choices about categories, comparisons, and what counts as data happen before a chart is drawn; visualization organizes reality rather than merely recording it.",
  },
  "q-dubois-portraits": {
    prompt: "Du Bois's data portraits were powerful because they...",
    choices: [
      "Personalized biographies of wealthy patrons",
      "Revealed patterns beyond individual images",
      "Replaced history with neutral statistics",
      "Separated current conditions from history",
    ],
    answer: 1,
    topic: "Data",
    explanation:
      "Du Bois combined statistics and visual design to make systemic patterns visible and to counter racist narratives of deficiency.",
  },
  "q-maps-arguments": {
    prompt: "Because there is no 'perfect' map, every map...",
    choices: [
      "Reproduces territory exactly and objectively",
      "Becomes more accurate with more data",
      "Emphasizes some relationships over others",
      "Is purely personal opinion and bias",
    ],
    answer: 2,
    topic: "Mapping",
    explanation:
      "Every map selects, omits, and emphasizes. The point is structural selectivity shaped by agendas, not simply personal opinion.",
  },
  "q-kibera-maps": {
    prompt: "Kibera's absence from useful maps shows that mapping can...",
    choices: [
      "Preserve community independence and privacy",
      "Make local knowledge more objective",
      "Prevent residents from navigating their city",
      "Limit recognition and access to services",
    ],
    answer: 3,
    topic: "Mapping",
    explanation:
      "Being left off official maps can make a community invisible to services and recognition; counter-mapping tries to change who gets to appear on the map.",
  },
  "q-osm-ownership": {
    prompt:
      "The comparison between OpenStreetMap and Google Maps shows that participation...",
    choices: [
      "Does not guarantee ownership or control",
      "Always produces open and shareable data",
      "Removes commercial interests from mapping",
      "Makes professional cartography unnecessary",
    ],
    answer: 0,
    topic: "Mapping",
    explanation:
      "Users can contribute to both platforms, but Google's MapMaker data remain proprietary. Participating is not the same as owning or controlling the result.",
  },
  "q-extinction-afterlives": {
    prompt:
      "Penner and Forty's 'extinction is not obliteration' means that extinct objects...",
    choices: [
      "Vanish without leaving any remainder",
      "Leave afterlives, traces, and alternative futures",
      "Prove their inferiority through total disappearance",
      "Are always replaced by better technology",
    ],
    answer: 1,
    topic: "Extinction & Obsolescence",
    explanation:
      "Lost objects leave skills, habits, forms, skeuomorphs, and alternative futures behind; disappearance is not proof that what vanished was inferior.",
  },
  "q-waste-hidden": {
    prompt: "'The Missing Link' argues that waste is...",
    choices: [
      "Fully eliminated by modern infrastructure",
      "Only a matter of individual consumer behavior",
      "A design problem often hidden or externalized",
      "Irrelevant to architecture and buildings",
    ],
    answer: 2,
    topic: "Waste",
    explanation:
      "Waste is a designed system. Architecture and infrastructure usually push it out of sight, externalizing costs across space and time.",
  },
  "q-ostrom-commons": {
    prompt: "Elinor Ostrom's commons principles include...",
    choices: [
      "Privatization and exclusion from shared land",
      "Central state control with no local monitoring",
      "No rules, sanctions, or conflict resolution",
      "Clear boundaries and user participation in rules",
    ],
    answer: 3,
    topic: "Public Space",
    explanation:
      "Ostrom found that durable commons depend on clear boundaries, locally adapted rules, user participation, monitoring, and conflict resolution—not simply open access.",
  },
  "q-de-facto-segregation": {
    prompt: "De facto segregation differs from de jure segregation because it...",
    choices: [
      "Exists in practice without official mandate",
      "Is always created by explicit laws and policy",
      "Is only a matter of private attitudes",
      "Has no spatial effects on neighborhoods",
    ],
    answer: 0,
    topic: "Inclusion & Exclusion",
    explanation:
      "De facto segregation appears as the outcome of practice and policy even when no law explicitly mandates it; de jure segregation is mandated by law.",
  },
  "q-blockbusting": {
    prompt: "Blockbusting was a practice in which...",
    choices: [
      "Black families lowered property values by moving in",
      "Agents exploited white panic to buy low and sell high",
      "The government integrated suburbs through loans",
      "Banks gave equal loans to all neighborhoods",
    ],
    answer: 1,
    topic: "Inclusion & Exclusion",
    explanation:
      "Real-estate agents spread panic about Black neighbors, bought white-owned homes cheaply, and resold them at inflated prices. Racism was exploited for profit.",
  },
  "q-cuff-demolition": {
    prompt:
      "Dana Cuff's 'Beyond the Last Resort' shows that public housing demolition can...",
    choices: [
      "Improve all residents' housing and stability",
      "Preserve neighborhood ties and community life",
      "Displace residents and destroy social networks",
      "Reduce racial inequality in the city",
    ],
    answer: 2,
    topic: "Public Housing",
    explanation:
      "Cuff shows that demolition framed as renewal displaced residents and destroyed social networks in neighborhoods such as Allen Parkway Village and Freedman's Town.",
  },
  "q-sears-homes": {
    prompt: "Sears Modern Homes were...",
    choices: [
      "Factory-built apartment towers",
      "Public housing units for veterans",
      "Luxury custom homes for elites",
      "Mail-order, pre-cut kit houses",
    ],
    answer: 3,
    topic: "Houses & Suburbs",
    explanation:
      "Sears sold mail-order kit homes: pre-cut lumber, doors, hardware, instructions, and sometimes financing, shipped by rail.",
  },
  "q-levittown": {
    prompt: "Levittown is best described as...",
    choices: [
      "Mass-produced and racially exclusive suburb",
      "An integrated public housing development",
      "A utopian commune outside the city",
      "A downtown urban renewal plan",
    ],
    answer: 0,
    topic: "Houses & Suburbs",
    explanation:
      "Levitt & Sons mass-produced affordable suburban houses for veterans while excluding Black families—democratizing homeownership and entrenching segregation at once.",
  },
  "q-frankfurt-kitchen": {
    prompt:
      "The Frankfurt Kitchen's efficiency had a feminist promise and a risk: it could...",
    choices: [
      "Eliminate all domestic labor and free women",
      "Raise expectations and isolate the cook",
      "Make kitchens communal and social spaces",
      "End gender inequality in housing design",
    ],
    answer: 1,
    topic: "Gender & Sexuality",
    explanation:
      "The fitted kitchen reduced steps, but efficiency could raise standards of housework and isolate the cook from children and guests.",
  },
  "q-playboy-penthouse": {
    prompt: "The 1956 Playboy penthouse reinforced...",
    choices: [
      "A family-centered suburban housing development",
      "A public housing model for single adults",
      "A gendered bachelor-pad ideal of domestic space",
      "A monastic aesthetic of restraint",
    ],
    answer: 2,
    topic: "Gender & Sexuality",
    explanation:
      "The penthouse designed a masculine bachelor ideal of entertaining, technology, modern furniture, and sexual freedom against the suburban family home.",
  },
  "q-curb-cut": {
    prompt: "The 'curb-cut effect' refers to...",
    choices: [
      "The idea that curbs themselves cause disability",
      "The removal of all sidewalks from a city",
      "A building code written only for cars",
      "Access features that end up helping many others",
    ],
    answer: 3,
    topic: "Disability",
    explanation:
      "Accommodations designed for disabled people—curb cuts, captions, ramps—often benefit a much wider public, including strollers, luggage, and aging bodies.",
  },
  "q-gissen-disability": {
    prompt: "David Gissen argues that disability should be understood as...",
    choices: [
      "A way of knowing and making architecture",
      "A purely medical problem to be fixed",
      "A reason to exclude users from design",
      "A style of decoration or ornament",
    ],
    answer: 0,
    topic: "Disability",
    explanation:
      "Gissen treats disability as a form of knowledge and practice, not only a medical condition to be accommodated after the fact.",
  },
  "q-mattern-care": {
    prompt:
      "Mattern's 'Concealment and Compassion' asks designers to consider...",
    choices: [
      "Only the efficiency, speed, and cost of care delivery",
      "Who is made visible or hidden in care environments",
      "Only the cost of care facilities",
      "Only the medical diagnosis of residents",
    ],
    answer: 1,
    topic: "Care",
    explanation:
      "Mattern frames care as relational and spatial: design decides who is visible, protected, autonomous, and supported in care environments.",
  },
  "q-tending": {
    prompt: "Moe and Friedman's 'tending' is best described as...",
    choices: [
      "One-time restoration to an original condition",
      "Demolition followed by replacement",
      "Ongoing care that anticipates future states",
      "Cosmetic renovation for appearance",
    ],
    answer: 2,
    topic: "Weathering & Tending",
    explanation:
      "Tending is ongoing, anticipatory care for a building's material life and future states—not a one-time restoration to an imagined original.",
  },
  "q-uva-memorial": {
    prompt: "The UVA Memorial to Enslaved Laborers primarily memorializes...",
    choices: [
      "Confederate soldiers who died in the war",
      "University presidents and wealthy donors",
      "Local farmers and landowners",
      "Enslaved people who built the university",
    ],
    answer: 3,
    topic: "Monuments & Memory",
    explanation:
      "The memorial honors the enslaved people who built and maintained the University of Virginia, countering institutional silence with names, research, and reflection.",
  },
  "q-cruz-forman": {
    prompt:
      "Cruz and Forman argue that sustainability must be connected to...",
    choices: [
      "Spatial justice and inequality",
      "Green marketing and corporate branding",
      "Luxury design and premium materials",
      "Technical fixes without social change",
    ],
    answer: 0,
    topic: "Sustaining the Future",
    explanation:
      "Cruz and Forman argue that sustainability is not only a technical or marketing goal; it must address spatial justice and inequality.",
  },
  "q-greenwashing": {
    prompt:
      "Zardini's critique of 'greenwashing' warns that architecture often...",
    choices: [
      "Refuses all environmental design and technology",
      "Uses green imagery without systemic change",
      "Ignores aesthetics in favor of engineering",
      "Abandons all technology and building codes",
    ],
    answer: 1,
    topic: "Sustaining the Future",
    explanation:
      "Zardini argues that green imagery and technical fixes can make architecture look sustainable while leaving consumption and growth intact.",
  },

  // -------------------------------------------------------------------------
  // Key figures, works, and fact-check traps (Study Hall breadth)
  // -------------------------------------------------------------------------

  "q-antonelli-moma": {
    prompt: "Which MoMA curator acquired the @ symbol for the design collection?",
    choices: [
      "Paola Antonelli",
      "Denise Scott Brown",
      "Ellen Lupton",
      "W.E.B. Du Bois",
    ],
    answer: 0,
    topic: "Key Figures & Works",
    explanation:
      "Paola Antonelli curated the 2010 acquisition of @ for MoMA's design collection, expanding design beyond physical objects.",
  },
  "q-dreyfuss-princess": {
    prompt: "Which designer created the Princess telephone?",
    choices: ["Dieter Rams", "Henry Dreyfuss", "Philippe Starck", "Charles Eames"],
    answer: 1,
    topic: "Key Figures & Works",
    explanation:
      "Henry Dreyfuss and Associates designed the Princess in 1959, targeting a young female consumer demographic.",
  },
  "q-rams-principle": {
    prompt: "Dieter Rams's design philosophy is often summarized as...",
    choices: [
      "Less, but better",
      "Less is a bore",
      "Form follows function",
      "Super normal is boring",
    ],
    answer: 0,
    topic: "Key Figures & Works",
    explanation:
      "Rams's ten principles and 'less, but better' argue for useful, unobtrusive, honest, and long-lasting design.",
  },
  "q-supernormal-authors": {
    prompt: "Which designers are associated with Super Normal?",
    choices: [
      "Charles and Ray Eames (Eames Office)",
      "Scott Brown and Robert Venturi",
      "Jasper Morrison and Naoto Fukasawa",
      "Kiel Moe and Daniel Friedman",
    ],
    answer: 2,
    topic: "Key Figures & Works",
    explanation:
      "Jasper Morrison and Naoto Fukasawa's Super Normal names design that is consciously ordinary, familiar, and unobtrusive.",
  },
  "q-burtynsky-project": {
    prompt: "Edward Burtynsky is the photographer behind which project?",
    choices: [
      "Manufactured Landscapes",
      "Objectified (Hustwit film)",
      "The Map (Hustwit short)",
      "Third Ward TX (documentary)",
    ],
    answer: 0,
    topic: "Key Figures & Works",
    explanation:
      "Burtynsky's photographs in Manufactured Landscapes expose extraction, factories, waste, and industrial scale behind finished commodities.",
  },
  "q-banham-environment": {
    prompt: "Who wrote The Architecture of the Well-Tempered Environment?",
    choices: ["Hsuan L. Hsu", "Reyner Banham", "Bruce Mau", "Chad Randl"],
    answer: 1,
    topic: "Key Figures & Works",
    explanation:
      "Reyner Banham's book frames architecture through mechanical services and environmental control, a reference point in Hsu's air-conditioning lecture.",
  },
  "q-dubois-1900": {
    prompt: "Who created the data portraits shown at the 1900 Paris Exposition?",
    choices: ["Jackie Mansky", "Jerry Brotton", "W.E.B. Du Bois", "Mikel Maron (OSM)"],
    answer: 2,
    topic: "Key Figures & Works",
    explanation:
      "Du Bois's hand-drawn charts visualized Black life and inequality, an early example of infographic activism.",
  },
  "q-ostrom-commons-figure": {
    prompt:
      "Who studied commons governance and proposed principles for shared resources?",
    choices: [
      "Justin McGuirk",
      "Richard Rothstein",
      "Dana Cuff",
      "Elinor Ostrom",
    ],
    answer: 3,
    topic: "Key Figures & Works",
    explanation:
      "Elinor Ostrom's research identified clear boundaries, user participation, monitoring, and conflict resolution as principles of durable commons.",
  },
  "q-rothstein-color-of-law": {
    prompt:
      "Who wrote The Color of Law, arguing that segregation was produced by government policy?",
    choices: [
      "Richard Rothstein",
      "Rick Lowe",
      "Dana Cuff",
      "Elinor Ostrom",
    ],
    answer: 0,
    topic: "Key Figures & Works",
    explanation:
      "Rothstein's The Color of Law is the basis for Segregated by Design: redlining, covenants, loans, and highways produced de facto segregation.",
  },
  "q-rick-lowe-project-row": {
    prompt: "Who founded Project Row Houses in Houston's Third Ward?",
    choices: [
      "Richard Rothstein",
      "Rick Lowe",
      "Dana Cuff",
      "Minoru Yamasaki",
    ],
    answer: 1,
    topic: "Key Figures & Works",
    explanation:
      "Artist Rick Lowe and community partners converted shotgun houses into art and community spaces, raising questions about who benefits from revitalization.",
  },
  "q-schutte-lihotzky": {
    prompt: "Who designed the Frankfurt Kitchen?",
    choices: [
      "Ray Eames",
      "Denise Scott Brown",
      "Schütte-Lihotzky",
      "Eileen Gray",
    ],
    answer: 2,
    topic: "Key Figures & Works",
    explanation:
      "Margarete Schütte-Lihotzky designed the mass-produced fitted kitchen for Frankfurt public housing in 1926–30.",
  },
  "q-disney-steel": {
    prompt:
      "Walt Disney Concert Hall's problematic reflective cladding is made of...",
    choices: ["Titanium panels", "Copper sheeting", "Zinc cladding", "Stainless steel"],
    answer: 3,
    topic: "Key Figures & Works",
    explanation:
      "The Disney Concert Hall is clad in stainless steel, not titanium. Its glare and heat problems are real, but the common material claim is wrong.",
  },
  "q-salk-tending": {
    prompt:
      "Which building is the case study in Moe and Friedman's 'Tending Building'?",
    choices: [
      "The Salk Institute",
      "The UVA Memorial",
      "Disney Concert Hall",
      "Pruitt-Igoe",
    ],
    answer: 0,
    topic: "Key Figures & Works",
    explanation:
      "The Salk Institute's teak windows weathered unevenly; aggressive restoration worsened the damage, illustrating the difference between repair and tending.",
  },
  "q-yamasaki-pruitt-igoe": {
    prompt: "Which architect designed Pruitt-Igoe?",
    choices: ["Louis Kahn", "Minoru Yamasaki", "Frank Gehry", "Paul Rudolph"],
    answer: 1,
    topic: "Key Figures & Works",
    explanation:
      "Minoru Yamasaki designed Pruitt-Igoe (1954), the St. Louis public housing project whose demolition became a contested symbol of policy failure.",
  },
  "q-allen-parkway": {
    prompt: "Which Houston public housing development does Dana Cuff study?",
    choices: [
      "Project Row Houses (Third Ward)",
      "Levittown",
      "Allen Parkway Village",
      "Pruitt-Igoe",
    ],
    answer: 2,
    topic: "Key Figures & Works",
    explanation:
      "Cuff's 'Beyond the Last Resort' examines Allen Parkway Village and Freedman's Town/Fourth Ward, where demolition threatened residents and social networks.",
  },
  "q-ed-roberts": {
    prompt: "Who helped win Berkeley's early curb-cut program?",
    choices: ["David Gissen", "Ray Tomlinson", "Louis Kahn", "Ed Roberts"],
    answer: 3,
    topic: "Key Figures & Works",
    explanation:
      "Disability rights activist Ed Roberts and the Rolling Quads helped make Berkeley's curb cuts a model for access and the broader curb-cut effect.",
  },
};
