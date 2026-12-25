export type SiteSection = { heading: string; body: string[]; bullets?: string[] };

export type SitePage = {
  slug: string;
  eyebrow: string;
  title: string;
  intro: string;
  sections: SiteSection[];
};

export const SITE_PAGES: SitePage[] = [
  {
    slug: "about",
    eyebrow: "Company",
    title: "About VornexChain",
    intro:
      "VornexChain is an all-in-one financial ecosystem that combines autonomous SpotGride Bot management with direct access to global markets — stocks, ETFs, bonds, commodities, crypto, forex, futures and margin trading — from a single account.",
    sections: [
      {
        heading: "Our mission",
        body: [
          "We believe professional-grade trading tools should not be reserved for institutions. Our mission is to put institutional execution, transparent pricing and intelligent automation in the hands of every investor.",
          "From a single dashboard you can allocate capital to AI-managed portfolios, open leveraged positions across asset classes, and move funds between your wallet and the markets without friction.",
        ],
      },
      {
        heading: "What we offer",
        body: ["One balance and one login cover the entire platform:"],
        bullets: [
          "SpotGride Bots with defined cycles and daily profit accrual",
          "A multi-asset trading terminal with isolated margin",
          "Internal transfers, referral rewards and bonus campaigns",
          "Human-reviewed deposits and payouts with full ledger history",
        ],
      },
      {
        heading: "Technology",
        body: [
          "Xchain, our proprietary AI engine, monitors global markets around the clock and combines technical, fundamental and risk signals to manage exposure. The platform is built on a modern, low-latency stack with real-time market data and automated settlement.",
        ],
      },
      {
        heading: "Security & compliance",
        body: [
          "Client funds are segregated, sensitive data is encrypted in transit and at rest, and operations are subject to regular third-party reviews. Our compliance programme is designed around transparency, auditability and responsible market conduct.",
        ],
      },
    ],
  },
  {
    slug: "contact",
    eyebrow: "Company",
    title: "Contact Us",
    intro:
      "Our support and compliance teams are available around the clock. Reach out and we will respond as quickly as possible.",
    sections: [
      {
        heading: "Client support",
        body: [
          "For account, deposit, withdrawal or trading questions, email support@vornexchain.pro. Live support is available 24/7 through the chat button on every page.",
        ],
      },
      {
        heading: "Compliance & legal",
        body: [
          "Regulatory, audit and legal enquiries can be sent to compliance@vornexchain.pro. We aim to acknowledge formal requests within two business days.",
        ],
      },
      {
        heading: "Partnerships",
        body: [
          "For referral partnerships, institutional liquidity and API access, contact partners@vornexchain.pro with a short description of your requirements.",
        ],
      },
    ],
  },
  {
    slug: "license",
    eyebrow: "Legal",
    title: "License & Regulation",
    intro:
      "VornexChain operates under strict regulatory oversight, ensuring your investments are protected by industry-leading security standards and legal compliance.",
    sections: [
      {
        heading: "Registrations",
        body: ["Our operating entities maintain the following registrations:"],
        bullets: [
          "Broker-Dealer Registration — official fintech registration certificate as a Broker-Dealer",
          "Money Transmitter License — licensed money transmitter certification for financial transactions",
          "Investment Adviser (RIA) — registered investment adviser certification for portfolio management",
        ],
      },
      {
        heading: "Safeguards",
        body: ["Compliance is embedded across the platform:"],
        bullets: [
          "Registered with financial regulatory authorities",
          "256-bit SSL encryption for all client traffic",
          "Cold storage for digital assets",
          "Regular third-party audits",
          "Segregated client funds",
          "GDPR-compliant data handling",
        ],
      },
      {
        heading: "Document requests",
        body: [
          "Copies of certificates and regulatory disclosures are available to verified clients and counterparties on request. Email compliance@vornexchain.pro and include your account reference.",
        ],
      },
    ],
  },
  {
    slug: "privacy-policy",
    eyebrow: "Legal",
    title: "Privacy Policy",
    intro:
      "This policy explains what information VornexChain collects, how we use it, and the choices you have. We keep data collection limited to what is necessary to operate your account safely.",
    sections: [
      {
        heading: "Information we collect",
        body: ["We collect information you provide directly and data generated by your use of the platform:"],
        bullets: [
          "Account details such as name, username and email address",
          "Verification information submitted through identity checks",
          "Transaction, trading and wallet activity",
          "Device, browser and log data used for security and diagnostics",
        ],
      },
      {
        heading: "How we use information",
        body: [
          "We use your information to operate and secure your account, process deposits and withdrawals, provide support, prevent fraud and comply with legal obligations. We do not sell personal data.",
        ],
      },
      {
        heading: "Cookies",
        body: [
          "We use essential cookies to keep you signed in and optional analytics and preference cookies to improve the product. You can manage your choices in the cookie banner or your browser settings.",
        ],
      },
      {
        heading: "Security and retention",
        body: [
          "Data is encrypted in transit and at rest and retained only as long as required for operational, legal and regulatory purposes. Access is restricted to authorised personnel.",
        ],
      },
      {
        heading: "Your rights",
        body: [
          "Depending on your jurisdiction, you may request access, correction, export or deletion of your personal data. Contact privacy@vornexchain.pro to exercise these rights.",
        ],
      },
    ],
  },
  {
    slug: "terms-and-conditions",
    eyebrow: "Legal",
    title: "Terms & Conditions",
    intro:
      "By accessing or using VornexChain you agree to these terms. Please read them carefully before opening an account or trading.",
    sections: [
      {
        heading: "Eligibility",
        body: [
          "You must be at least 18 years old and legally permitted to use our services in your jurisdiction. You are responsible for compliance with local laws and tax obligations.",
        ],
      },
      {
        heading: "Accounts",
        body: [
          "You are responsible for safeguarding your credentials and for all activity under your account. Information you provide must be accurate and kept up to date.",
        ],
      },
      {
        heading: "Trading and balances",
        body: [
          "Trading involves risk and leveraged products can move rapidly against you. Orders are executed according to the platform rules displayed at the time. Market data may be simulated in demonstration environments.",
        ],
      },
      {
        heading: "Deposits and withdrawals",
        body: [
          "Deposits and withdrawals are reviewed before settlement and may require verification. Fees, minimums and processing times are shown in the platform before you confirm a request.",
        ],
      },
      {
        heading: "Prohibited use",
        body: [
          "You may not use the service for unlawful activity, market manipulation, fraud, circumventing controls, or interfering with the platform's operation or security.",
        ],
      },
      {
        heading: "Changes and termination",
        body: [
          "We may update these terms or suspend accounts that breach them. Material changes will be notified through the platform or by email.",
        ],
      },
    ],
  },
  {
    slug: "risk-disclosure",
    eyebrow: "Legal",
    title: "Risk Disclosure",
    intro:
      "Trading and investing carry risk. This disclosure summarises the principal risks you should understand before using VornexChain.",
    sections: [
      {
        heading: "Market risk",
        body: [
          "Prices of stocks, ETFs, bonds, commodities, crypto assets, forex and futures can fluctuate sharply. You may lose some or all of your invested capital.",
        ],
      },
      {
        heading: "Leverage and margin",
        body: [
          "Leveraged positions amplify both gains and losses. A small adverse move can trigger liquidation of your margin. Only trade with capital you can afford to lose and monitor open positions carefully.",
        ],
      },
      {
        heading: "Automated strategies",
        body: [
          "SpotGride Bots and automated strategies apply predefined rules but cannot eliminate risk or guarantee profit. Targets and historical performance are not promises of future results.",
        ],
      },
      {
        heading: "Liquidity and execution",
        body: [
          "Market conditions, volatility and technical factors can affect execution price and speed. In some environments quotes may be delayed or simulated.",
        ],
      },
      {
        heading: "Suitability",
        body: [
          "Nothing on this platform constitutes financial, tax or legal advice. Consider your objectives, experience and risk tolerance, and seek independent advice where appropriate.",
        ],
      },
    ],
  },
];

export function getSitePage(slug: string): SitePage | undefined {
  return SITE_PAGES.find((p) => p.slug === slug);
}
