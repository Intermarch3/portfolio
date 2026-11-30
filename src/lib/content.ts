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
      details: "Co-building the contracts, the event listener and the dapp. Funded by a CoW grant.",
      links: [{ label: "See website", href: "https://polyswap.lucasl.dev/" }],
      images: ["/folio/polyswap-1.webp", "/folio/polyswap-2.webp", "/folio/polyswap-3.webp"],
    },
    {
      cells: ["Yeld", "Product, backend", "TypeScript, Rust", "2026"],
      description:
        "A DeFi savings app for people getting started: clear choices, honest yields, and an onchain data layer that keeps balances and history accurate.",
      details: "Building the product, the TypeScript backend and the Rust indexer.",
    },
    {
      cells: ["SAIL", "Smart contracts, app", "Move, Sui", "2025"],
      description:
        "No-code DeFi strategies on Sui: compose flash loans, swaps and lending into a strategy, simulate it, then execute it in one transaction.",
      links: [{ label: "View on GitHub", href: "https://github.com/PoCInnovation/Sail" }],
      images: ["/folio/sail.webp"],
    },
    {
      cells: ["ChainFlow", "Solo build", "EIP-7702, Chainlink", "2025"],
      description:
        "Onchain subscriptions with automated execution. EIP-7702 delegates the account, Chainlink Automation triggers each payment on schedule.",
      links: [{ label: "View on GitHub", href: "https://github.com/Intermarch3/ChainFlow" }],
      images: ["/folio/chainflow.webp"],
    },
    {
      cells: ["BetFi", "Team project", "Solidity, Katana", "2025"],
      description: "Prediction markets on the performance of DeFi strategies, built at ETHGlobal Cannes.",
      links: [{ label: "View on GitHub", href: "https://github.com/PoCInnovation/BetFi" }],
      images: ["/folio/betfi.webp"],
    },
    {
      cells: ["Hackathons", "3 wins", "ETHGlobal, Sui", "2024–25"],
      description: "Three hackathon wins across ETHGlobal and Sui events, building working products in a weekend.",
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
        "Implemented Rust integrations for Tempo, Concordium, Radix and Horizen EON. Contributed to shared EVM parsing and resolved production data issues.",
      details: "Internship, March to July 2026.",
      links: [{ label: "cryptio.co", href: "https://cryptio.co/" }],
      preview: "/folio/cryptio.webp",
    },
    {
      cells: ["Ramify", "Fullstack Developer", "Investment workflows", "2025"],
      description:
        "Automated investment workflows and partner API integrations. Contributed to AI-assisted CI/CD.",
      details: "Internship, September 2025 to February 2026.",
      links: [{ label: "ramify.fr", href: "https://www.ramify.fr/" }],
      preview: "/folio/ramify.webp",
    },
    {
      cells: ["Gno.land", "Blockchain Developer", "Optimistic oracle", "2025"],
      description: "Built an optimistic oracle for the Gno.land blockchain.",
      details: "Fixed-term contract.",
      links: [{ label: "gno.land", href: "https://gno.land/" }],
      preview: "/folio/gnoland.webp",
    },
    {
      cells: ["Kiln", "Blockchain Developer", "Staking, monitoring", "2024"],
      description:
        "Built onchain monitoring dashboards and a routing service for staking and lending products.",
      details: "Internship, July to December 2024.",
      links: [{ label: "kiln.fi", href: "https://www.kiln.fi/" }],
      preview: "/folio/kiln.webp",
    },
    {
      cells: ["Epitech", "Computer science", "Software engineering", "2023–28"],
      description: "Master's programme in computer science, in progress. Led student teams at PoC Innovation.",
    },
  ],
};

export const contact = [
  { label: "Email", value: "lucas.leclerc@epitech.eu", href: "mailto:lucas.leclerc@epitech.eu" },
  { label: "GitHub", value: "Intermarch3", href: "https://github.com/Intermarch3" },
  { label: "LinkedIn", value: "leclerclucas", href: "https://www.linkedin.com/in/leclerclucas/" },
  { label: "X", value: "@intermarch3", href: "https://x.com/intermarch3" },
];
