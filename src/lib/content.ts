/** Portfolio content: site details and the lists on the home page. */

export const site = {
  name: "Lucas Leclerc",
  title: "Lucas Leclerc — Blockchain & DeFi engineer",
  description:
    "Blockchain engineer focused on DeFi, protocol integrations and onchain data. Selected work, experience and notes.",
  // Absolute URL of the deployed site, for social previews (set SITE_URL when deploying).
  url: process.env.SITE_URL,
};

/** Home page sections, in page order (hero and post navigation). */
export const sections = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "blog", label: "Blog" },
  { id: "contact", label: "Contact" },
];

export type LedgerItem = {
  /** Visible cells, left to right (the last one is right-aligned). */
  cells: string[];
  description: string;
  details?: string;
  links?: { label: string; href: string }[];
  images?: string[];
  /** Floating preview shown on hover (experience list). */
  preview?: string;
};

export type Ledger = {
  id: string;
  title: string;
  columns: string[];
  items: LedgerItem[];
  withPreview?: boolean;
};

export const work: Ledger = {
  id: "work",
  title: "Selected work",
  columns: ["Role", "Stack", "Year"],
  items: [
    {
      cells: ["PolySwap", "Co-founder, full-stack", "CoW Protocol, Polymarket", "2026"],
      description:
        "Token swaps that wait for the world to agree. Pin a swap to a Polymarket question, set an odds threshold, and the order fires on CoW Protocol only when the market crosses it.",
      details: "Building the contracts, the event listener and the dapp. Funded by a CoW grant.",
      links: [{ label: "See website", href: "https://polyswap.lucasl.dev/" }, { label: "View on Github", href: "https://github.com/PolyswapLabs" }],
      images: ["/folio/polyswap-market.webp", "/folio/polyswap-setup.webp", "/folio/polyswap-filled.webp"],
    },
    {
      cells: ["Yeld", "Co-Founder, DeFi backend", "TypeScript", "2026"],
      description:
        "A DeFi savings app for people getting started: Yeld lets people who have never used a wallet earn the returns of DeFi lending and yield products, and handles the routing of their savings across protocols.",
      details:
        "I own the DeFi side of the backend: selecting and understanding the protocols, then routing each investment to them.",
      links: [{ label: "See website", href: "https://yeldfi.eu" }],
      images: ["/folio/yeld-landing.webp", "/folio/yeld-mobile.webp", "/folio/yeld-strategies.webp"],
    },
    {
      cells: ["SAIL", "Smart contracts, app", "Move, Sui", "2025"],
      description:
        "No-code DeFi strategies on Sui: compose flash loans, swaps and lending into a strategy, simulate it, then execute it in one transaction.",
      links: [{ label: "View on GitHub", href: "https://github.com/PoCInnovation/Sail/tree/v0" }],
    },
    {
      cells: ["ChainFlow", "Solo build", "EIP-7702, Chainlink", "2025"],
      description:
        "Onchain subscriptions with automated execution. EIP-7702 delegates the account, Chainlink Automation triggers each payment on schedule.",
      links: [{ label: "View on GitHub", href: "https://github.com/Intermarch3/ChainFlow" }],
    },
    {
      cells: ["BetFi", "Team project", "Solidity, Katana", "2025"],
      description: "Prediction markets on the performance of DeFi strategies, built at ETHGlobal Cannes.",
      links: [{ label: "View on GitHub", href: "https://github.com/PoCInnovation/BetFi" }],
    },
    {
      cells: ["Hackathons", "4 wins", "ETHGlobal, Sui", "2024–26"],
      description: "Four hackathon wins across ETHGlobal Bangkok and Cannes and Sui events, building working products in a weekend.",
      links: [{ label: "ETHGlobal Cannes 2026", href: "https://ethglobal.com/showcase/polyledger-u5k4j" }],
    },
  ],
};

export const experience: Ledger = {
  id: "experience",
  title: "Experience",
  columns: ["Role", "Focus", "Year"],
  withPreview: true,
  items: [
    {
      cells: ["Cryptio", "Blockchain Data Engineer", "Rust, indexing, gRPC", "2026"],
      description:
        "Implemented Rust integrations for Tempo, Concordium, Radix and many more deployed in production. Also worked on RPC call optimization and shared EVM parsing lib.",
      details: "Internship, March to July 2026.",
      links: [{ label: "cryptio.co", href: "https://cryptio.co/" }],
      preview: "/folio/cryptio.webp",
    },
    {
      cells: ["Ramify", "Fullstack Developer", "Investment workflows, Typescript", "2025"],
      description:
        "Automated investment workflows and partner API integrations. Contributed to AI-assisted CI/CD.",
      details: "Internship, September 2025 to February 2026.",
      links: [{ label: "ramify.fr", href: "https://www.ramify.fr/" }],
      preview: "/folio/ramify.webp",
    },
    {
      cells: ["Gno.land", "Blockchain Developer", "Optimistic oracle", "2025"],
      description: "Built an optimistic oracle and its CLI for the Gno.land blockchain.",
      details: "Fixed-term contract.",
      links: [{ label: "gno.land", href: "https://gno.land/" }],
      preview: "/folio/gnoland.webp",
    },
    {
      cells: ["Kiln", "Blockchain Developer", "Staking, monitoring, Go", "2024"],
      description:
        "Built live onchain monitoring and a routing service for staking and lending products.",
      details: "Internship, July to December 2024.",
      links: [{ label: "kiln.fi", href: "https://www.kiln.fi/" }],
      preview: "/folio/kiln.webp",
    },
    {
      cells: ["PoC Innovation", "President", "Hackathons, partners", "2024–26"],
      description:
        "Student innovation lab in Paris and Lyon: around 40 students building open-source projects in AI, blockchain, security and software, often with companies and research labs. I led the blockchain pole for a year, then ran the association as president.",
      details:
        "Head of blockchain 2024–25, president 2025–26. Organised 15+ of the 40–50 workshops PoC runs each year, two hackathons including a 24-hour trading hackathon with Ramify (200+ participants), brought in a new partner, and ran an AI project with Institut Pasteur: a medical pre-consultation assistant.",
      links: [
        { label: "poc-innovation.fr", href: "https://poc-innovation.fr/" },
        { label: "GitHub", href: "https://github.com/PoCInnovation" },
      ],
      images: ["/folio/poc-hackathon-ramify-talk.webp", "/folio/poc-hackathon-ramify.webp", "/folio/poc-ethglobal-cannes.webp"],
      preview: "/folio/poc.webp",
    },
    {
      cells: ["Epitech", "Computer science", "Software engineering", "2023–28"],
      description: "Master's programme in computer science, in progress.",
      preview: "/folio/epitech.webp",
    },
  ],
};

export const contact = [
  { label: "Email", value: "lucas.leclerc@epitech.eu", href: "mailto:lucas.leclerc@epitech.eu" },
  { label: "GitHub", value: "Intermarch3", href: "https://github.com/Intermarch3" },
  { label: "LinkedIn", value: "leclerclucas", href: "https://www.linkedin.com/in/leclerclucas/" },
  { label: "X", value: "@intermarch3", href: "https://x.com/intermarch3" },
];
