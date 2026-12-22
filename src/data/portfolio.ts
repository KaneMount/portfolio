export const profile = {
  name: "Margus Mägi",
  title: "Senior Unreal Engine Developer",
  roles: ["Gameplay", "Multiplayer", "Tech Lead"],
  founderLine: "Founder, Dynamic Render Interactive OÜ",
  location: "Keila, Estonia",
  intro:
    "Unreal Engine developer with 8+ years of professional experience building games, multiplayer systems, VR experiences and real-time applications. Experienced in gameplay development, networking, performance optimization, backend integration, development tools and technical leadership.",
  heroTags: ["UE5", "C++", "Multiplayer", "AWS", "Gameplay", "Technical Leadership"],
  email: "margus@dynamicrenderinteractive.com",
  links: {
    linkedin: "https://linkedin.com/in/margusmagi-unreal",
    company: "https://dynamicrenderinteractive.com/",
    portfolio: "https://kanemount.github.io/portfolio/",
  },
  // Set to a file path once the PDF exists. While null, no CV button is rendered anywhere.
  cvUrl: null as string | null,
  availability: ["Remote", "Full-time / part-time", "Employment", "Contract / freelance", "B2B"],
  languages: [
    { name: "Estonian", level: "Fluent" },
    { name: "English", level: "Fluent" },
  ],
  about: [
    "I'm an Unreal Engine developer based in Keila, Estonia. I have worked professionally with UE4 and UE5 for 8+ years, 4+ of them as a Tech Lead, across games, VR, multiplayer and real-time interactive projects.",
    "In 2024 I founded Dynamic Render Interactive OÜ for Unreal Engine development, contract work and independent projects.",
    "I enjoy solving hard technical problems and building robust systems that a team can rely on: gameplay, networking, backend, tools and the development infrastructure around them.",
  ],
  interests: [
    { title: "Disc golf", detail: "Estonian Doubles Amateur Champion (2025)" },
    { title: "Music", detail: "Piano, guitar, electronic music production" },
  ],
};

// For type "youtube", src is the YouTube video ID only (not a full URL).
export type ProjectMedia =
  | { type: "image" | "video"; src: string; alt: string }
  | { type: "youtube"; src: string; alt: string; poster?: string };

export type DeepDive = {
  label: string; // small mono line above the title
  title: string;
  problem: string;
  decision: string[];
  tradeoff: string;
  evidence: string;
  diagram?: "minimap-replication" | "backend-migration";
  link?: { label: string; url: string };
};

export type Project = {
  id: string;
  title: string;
  category: string;
  size: "featured" | "large" | "standard";
  status?: string;
  role?: string;
  period?: string;
  periodDetail?: string[]; // shown under the PERIOD row
  context?: string;
  summary: string;
  contributions: string[];
  tags: string[];
  link: { label: string; url: string };
  media: ProjectMedia[]; // empty array = render the labeled placeholder
  caseStudy?: { title: string; points?: string[]; deepDive?: DeepDive }[];
};

export const projects: Project[] = [
  {
    id: "cradle-of-sins",
    title: "Cradle of Sins",
    category: "Professional Game Development",
    size: "featured",
    status: "Unreleased · Closed playtesting",
    role: "Tech Lead / Senior Unreal Engine Developer",
    period: "2019 – Dec 2025",
    periodDetail: ["2019 – Mar 2024 · at U24 Solutions", "Apr 2024 – Dec 2025 · via Dynamic Render Interactive"],
    summary:
      "PC/VR cross-play multiplayer MOBA that reached closed playtesting on Steam. As Tech Lead I worked on dedicated-server gameplay, the migration of the online backend from GameSparks to AWS, and a browser-based interactive spectator system built on Unreal Engine Pixel Streaming.",
    contributions: [
      "Multiplayer gameplay systems on dedicated servers",
      "Backend migration from GameSparks to AWS",
      "Browser-based interactive spectator system",
      "Game and render thread optimization",
      "Editor tools and technical leadership",
    ],
    tags: [
      "PC/VR cross-play",
      "Dedicated servers",
      "Replication",
      "AWS / GameLift",
      "Pixel Streaming",
      "Performance optimization",
      "Gameplay systems",
      "Editor tools",
    ],
    link: {
      label: "View case study",
      url: "https://www.dynamicrenderinteractive.com/work/case-study-2",
    },
    media: [
      { type: "youtube", src: "E5levOlcmms", alt: "Cradle of Sins official trailer" },
      { type: "youtube", src: "gsfzphAT3tg", alt: "Browser spectator triggering a meteor shower in a live Cradle of Sins match through Unreal Engine Pixel Streaming" },
      { type: "youtube", src: "758txZn6fWg", alt: "Recap of a Cradle of Sins tournament from the game's VR MOBA phase" },
      { type: "image", src: "media/cradle-of-sins/bongo-tower.jpg", alt: "Bongo Tower, the PC/VR platformer game mode of Cradle of Sins" },
      { type: "image", src: "media/cradle-of-sins/serpents-rest.jpg", alt: "Serpent's Rest, the PC/VR MOBA game mode of Cradle of Sins" },
    ],
    caseStudy: [
      {
        title: "Multiplayer",
        deepDive: {
          label: "2019 · U24 Solutions · VR MOBA phase",
          title: "A minimap that costs almost nothing to replicate",
          problem:
            "The VR MOBA mode needed a minimap showing every allied structure, hero, minion and jungle camp, enemies only while an allied unit could see them, alerts when an allied structure took heavy damage, and where allied units died. That is a lot of constantly changing state to keep in sync on every connected client without taking bandwidth away from gameplay.",
          decision: [
            "Kept the minimap data on each player's PlayerState: two FFastArraySerializer arrays, one for structures (type, team, location, health, under-attack flag) and one for minions (ID, team, X and Y), replicated only to the owning player (COND_OwnerOnly). Hero data was already replicated through the PlayerStates.",
            "On the server, the GameState ran a timer about twice per second that collected the latest structure and minion data and updated the arrays of players with the minimap open, with only what that player's team could see.",
            "FFastArraySerializer sends only entries that changed; clients interpolate minion positions between updates.",
            "Quantized to what the map needs: X and Y at map accuracy, not full transforms.",
            "Skipped unchanged data: structure locations are sent once, after that only health and the under-attack flag; minions only after moving far enough.",
            "Players with the minimap closed get no minimap updates at all. Whether the map is open is an owner-only flag on the PlayerState.",
          ],
          tradeoff:
            "I also measured filtering out data each player could already see. The bandwidth it saved didn't justify the extra server CPU, which was limited too, so I left it out and spent the time on bigger wins. For the same reason the timer keeps running when no map is open, and hero data is replicated regardless: both cost so little that keeping them simple was the better choice.",
          evidence:
            "Network profiling showed minimap replication among the cheapest items in the bandwidth budget, far below movement. I tuned the update rate in playtests until players didn't notice the gaps. It ran in the online Alpha Cup tournament, with players connecting from home.",
          diagram: "minimap-replication",
          link: {
            label: "An early version in the Alpha Cup final broadcast (icons still snap between updates; smoothing came later)",
            url: "https://www.youtube.com/watch?v=9ZLcjLVsaQM&t=2399s",
          },
        },
      },
      {
        title: "Cloud & Backend",
        deepDive: {
          label: "2022 · U24 Solutions",
          title: "Rebuilding the online backend on AWS before GameSparks shut down",
          problem:
            "GameSparks ran login, matchmaking (together with AWS GameLift), player profiles, leaderboards and in-game currency. It was shutting down at the end of September 2022, and its AWS-hosted successor never got past a US-only preview. The backend had to be rebuilt before the shutdown, and nobody on the team had AWS experience.",
          decision: [
            "Rebuilt the backend directly on AWS, where the game servers already ran on GameLift, instead of moving to another ready-made service. Those cost more for what we needed and would have limited us to their feature set again, as GameSparks did.",
            "Login: Cognito user pools, with login calls through API Gateway. For the Steam playtest I built a custom auth flow with Cognito Lambda triggers that verified the player through Steam: the first launch created an account tied to the Steam account, with no username or password, and later launches signed in automatically. In-house testers used a separate user pool with the default email and password sign-in.",
            "Profiles, leaderboards and in-game currency: DynamoDB tables, read and written through API Gateway (REST) and Lambda.",
            "Lobbies over API Gateway WebSocket, so lobby changes arrive as events instead of the game polling the API.",
            "Matches started on GameLift servers in the US, EU or Asia, picked by the players' average ping. The player base was too small for ranked matchmaking.",
            "Learned AWS from scratch and built it alongside my tech lead role. It took a few months to get everything working as before or better.",
            "Recreated playtester accounts instead of migrating them, since the game wasn't released.",
          ],
          tradeoff:
            "Full control meant building and maintaining everything ourselves. Today I'd define every service in CloudFormation from day one and keep the Lambda code refactored and documented as I go. We left that for later, more urgent work always came first, and anyone taking over the backend would have faced a long learning curve.",
          evidence:
            "The game worked exactly as before: hosting and joining lobbies, starting matches and playing on GameLift-hosted servers. Running costs stayed the same or went down compared with GameSparks, and the backend and game servers now ran in one cloud.",
          diagram: "backend-migration",
        },
      },
      {
        title: "Interactive Spectator",
        points: [
          "Designed and implemented a browser-based interactive spectator system using Unreal Engine Pixel Streaming/WebRTC, with cloud-hosted spectator clients connecting to active GameLift sessions and streaming the live Unreal session to web viewers.",
          "Implemented bidirectional browser-to-Unreal interaction, allowing an authorized viewer to trigger gameplay events such as meteor showers, player buffs and item spawns directly through the streamed game view.",
          "Collaborated with the web developer on browser-side integration.",
        ],
      },
      {
        title: "Performance & Tools",
        points: [
          "Profiled and optimized game and render threads; delivered stability and performance improvements.",
          "Refactored legacy systems toward data-oriented architecture and built editor tools to speed up designer iteration.",
        ],
      },
      {
        title: "Leadership",
        points: ["Led task planning with a small team, code reviews and Perforce/Jira workflows."],
      },
    ],
  },
  {
    id: "gscan-metro",
    title: "GScan: Metro Render",
    category: "Unreal Engine Cinematic",
    size: "large",
    role: "Unreal Engine cinematics",
    period: "Dec 2026",
    context: "Client project at Dynamic Render Interactive",
    summary:
      "A 46-second film for investor presentations, made in Unreal Engine 5. It follows a metro train carrying GScan's detectors under the street, then pulls back to show the whole city and its metro lines. The first version was made in four days, and the final film was delivered in 4K at 60 fps.",
    contributions: [
      "Generated the city with Unreal's PCG tools and Epic's City Sample buildings",
      "Modelled the ground cutaway in Blender and built the underground set around it, with ready-made train and tunnel assets",
      "Made the Niagara particle effects, wireframe overlay materials and spline-based metro lines that draw on over the city",
      "Animated the cameras, trains and opening carriage in Sequencer",
      "Rendered with Movie Render Queue and edited in DaVinci Resolve",
    ],
    tags: ["UE5", "Cinematics", "PCG", "Niagara", "Sequencer", "Movie Render Queue", "Blender", "DaVinci Resolve"],
    link: {
      label: "View case study",
      url: "https://www.dynamicrenderinteractive.com/work/gscan-metro-render",
    },
    media: [
      { type: "image", src: "media/gscan-metro/gscan-metro-city.jpg", alt: "Aerial view of a city with coloured metro lines drawn across it, rendered in Unreal Engine" },
      { type: "video", src: "media/gscan-metro/gscan-metro-pullout.mp4", alt: "Camera pulling back from a street to a view of the whole city" },
      { type: "video", src: "media/gscan-metro/gscan-metro-timelapse.mp4", alt: "Metro trains passing through an underground cutaway below a city street" },
      { type: "video", src: "media/gscan-metro/gscan-metro-carriage.mp4", alt: "Close-up of detector units inside an opened metro carriage" },
      { type: "image", src: "media/gscan-metro/gscan-metro-detectors.jpg", alt: "Row of white detector units inside an opened metro carriage" },
      { type: "image", src: "media/gscan-metro/gscan-metro-underground.jpg", alt: "Cutaway of a city street with buried pipes and a metro tunnel below" },
    ],
  },
  {
    id: "god-machine",
    title: "God Machine",
    category: "Game Jam · Epic AI MegaJam 2026",
    size: "large",
    role: "Gameplay design / Systems architecture",
    context: "Five-person team, game jam project",
    summary:
      "A time-loop FPS where previous attempts return as allied soldiers. Built in Unreal Engine by a five-person team for the Epic AI MegaJam 2026.",
    contributions: [
      "Designed the core gameplay loop",
      "Designed the take/ghost systems and their architecture",
      "Established Perforce and Trello workflows for the team",
      "Set up human-reviewed AI-assisted changelists",
    ],
    tags: ["Unreal Engine", "FPS", "Time loop", "Gameplay systems", "Architecture", "Perforce", "Game jam"],
    link: { label: "Play on itch.io", url: "https://khuzdul.itch.io/god-machine" },
    media: [
      { type: "youtube", src: "MPeXPTN0FZI", alt: "Short God Machine gameplay video" },
      { type: "image", src: "media/god-machine/god-machine.jpg", alt: "God Machine in-game screenshot" },
    ],
  },
  {
    id: "slum-ball",
    title: "Slum Ball",
    category: "Released VR Game",
    size: "standard",
    role: "Gameplay / Optimization",
    context: "Developed at U24 Solutions",
    summary:
      "Released single-player VR title. I worked on gameplay implementation and performance optimization.",
    contributions: ["VR gameplay features in Blueprint/C++", "Performance profiling and optimization"],
    tags: ["VR", "Unreal Engine", "Blueprint / C++", "Gameplay", "Optimization"],
    link: {
      label: "View on Steam",
      url: "https://store.steampowered.com/app/850500/Slum_Ball_VR_Tournament/",
    },
    media: [
      { type: "image", src: "media/slum-ball/slum-ball.jpg", alt: "Slum Ball VR gameplay: a sewer tunnel lane with targets at the far end" },
    ],
  },
  {
    id: "gscan",
    title: "GScan: Scanner Renders",
    category: "Unreal Engine Cinematic",
    size: "standard",
    role: "Cinematic production",
    period: "2022",
    context: "Client project for GScan",
    summary:
      "Early concept renders and footage of GScan's scanner, made for investor presentations before the product was ready. They show it in a container port and on a desert highway. GScan's real scanner has since been built and looks a little different.",
    contributions: ["Scene setup and lighting", "Cameras and sequencing", "Rendered output"],
    tags: ["Product visualization", "Scene setup", "Lighting", "Cameras", "Sequencer", "Rendered output"],
    link: {
      label: "View case study",
      url: "https://www.dynamicrenderinteractive.com/work/case-study-1",
    },
    media: [
      { type: "image", src: "media/gscan/gscan-docks.jpg", alt: "GScan promotional render of the scanner at a container port" },
    ],
  },
];

export const minimapDiagramContent = {
  cost: "MINIMAP COST",
  bandwidth: "Net bandwidth",
  work: "Server work",
  costNote: "illustrative, not measured",
  server: "SERVER",
  gameState: "GameState",
  timerTitle: "Timer · ~2× per second",
  timerLine: "collects structure and minion data, checks what each team can see",
  timerNote: "always running",
  playerStates: ["PlayerState · Player A", "PlayerState · Player B"],
  clients: ["CLIENT A", "CLIENT B"],
  structures: "Structures array",
  minions: "Minions array",
  ownerOnly: "FFastArraySerializer · owner only",
  heroes: "Hero information",
  replicated: "always replicated",
  copy: "PlayerState (replicated copy)",
  notUpdated: "not updated",
  open: "minimap open",
  closed: "minimap closed",
  toggles: ["Client A minimap", "Client B minimap"],
  stateClients: ["Client A", "Client B"],
  on: "on",
  off: "off",
  pause: "Pause",
  play: "Play",
  caption: "Minimap replication: on the server, the GameState updates the minimap arrays on the PlayerStates of players with the map open, about twice per second, with only what their team can see. GameState and PlayerStates exist on the server and on every client.",
} as const;

export const backendDiagramContent = {
  before: "Before · GameSparks",
  after: "After · AWS",
  rows: [
    { label: "LOGIN", before: ["GameSparks"], after: ["API Gateway", "Cognito"], subRows: ["Steam playtest pool · custom auth triggers (Lambda)", "In-house pool · email + password"], changed: true },
    { label: "LOBBIES", before: ["GameSparks"], after: ["API Gateway · WebSocket", "Lambda"], note: "events, no polling", changed: true },
    { label: "PROFILES · LEADERBOARDS · CURRENCY", before: ["GameSparks"], after: ["API Gateway · REST", "Lambda", "DynamoDB"], changed: true },
    { label: "GAME SERVERS", before: ["AWS GameLift"], after: ["AWS GameLift · US · EU · Asia"], note: "region picked by average ping", changed: false },
  ],
  summaryBefore: "Two providers: GameSparks for online services, AWS for game servers.",
  summaryAfter: "One cloud: online services and game servers both on AWS.",
  caption: "Backend migration: features moved from GameSparks to API Gateway, Lambda, Cognito and DynamoDB, next to the GameLift game servers that were already on AWS.",
} as const;

// For use in the next step (not rendered yet).
export const expertise = [
  { name: "Unreal Engine", items: ["UE4 / UE5", "C++", "Blueprint", "Gameplay systems", "Editor tools"] },
  { name: "Multiplayer & Networking", items: ["Dedicated servers", "Replication", "Authority", "RPC patterns"] },
  { name: "Cloud & Backend", items: ["AWS", "GameLift", "Cognito", "API Gateway", "Lambda", "DynamoDB", "EC2", "Linux server environments"] },
  { name: "Real-time Streaming", items: ["Unreal Engine Pixel Streaming", "WebRTC"] },
  { name: "Performance", items: ["Profiling", "Optimization", "Refactoring"] },
  { name: "Development Infrastructure", items: ["Perforce", "UnrealGameSync", "Horde", "Backups / automation"] },
  { name: "Scripting", items: ["Python", "Bash"] },
  { name: "Leadership & Workflow", items: ["Architecture", "Task planning", "Code reviews", "Jira", "Remote team collaboration"] },
  { name: "AI-assisted Development", items: ["Claude Code", "ChatGPT", "Coding", "Debugging", "Research"] },
];

export const experience = [
  {
    company: "Dynamic Render Interactive OÜ",
    url: "https://dynamicrenderinteractive.com/",
    role: "Founder / Senior Unreal Engine Developer",
    period: "Apr 2024 – Present",
    location: "Keila, Estonia",
    points: [
      "Founded the company for Unreal Engine development, contract work and independent projects.",
      "Built and maintain a small-studio Unreal development stack using Perforce, UnrealGameSync and Horde, including automated NAS backups and supporting scripts.",
      "Tech Lead on Cradle of Sins (Apr 2024 – Dec 2025).",
    ],
    relatedProjectIds: ["cradle-of-sins", "gscan"],
  },
  {
    company: "U24 Solutions",
    url: null,
    role: "Unreal Engine Developer → Tech Lead",
    period: "Sep 2017 – Apr 2024",
    location: "Tallinn, Estonia",
    points: [
      "Unreal Engine development across released VR projects and interactive experiences; implemented gameplay features in Blueprint/C++.",
      "Profiled and optimized performance; refactored and maintained production codebases.",
      "As Tech Lead: task planning, code reviews, technical direction and team workflows.",
    ],
    relatedProjectIds: ["slum-ball"],
    extraLink: {
      label: "U24 Solutions on Steam",
      url: "https://store.steampowered.com/search/?developer=U24%20Solutions",
    },
  },
];
