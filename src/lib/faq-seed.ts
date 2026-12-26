export type FaqSeed = {
  question: string;
  answer: string;
  category: string;
};

/**
 * Extended FAQ set shown on the public /faqs page only (show_on_site = FALSE).
 * Seeded once into the database and editable afterwards from Admin → FAQs.
 */
export const EXTRA_FAQS: FaqSeed[] = [
  // Getting started & account
  {
    question: "How do I verify my email address?",
    answer: "When you register we send a verification link to your email address. Open the link to confirm your email. If you need a new link, sign in and go to Settings → Profile, then click Resend verification email. The link opens /verify-email and updates your account instantly.",
    category: "Getting started",
  },
  {
    question: "I did not receive the verification email. What should I do?",
    answer: "Check your spam or promotions folder and make sure the address on your profile is correct. Go to Settings → Profile and resend the email, then wait a few minutes. If it still does not arrive, open a support ticket from Help & Support and our team will verify the address manually.",
    category: "Getting started",
  },
  {
    question: "I forgot my password. How do I regain access to my account?",
    answer: "For security, password resets are handled by our support team. Open live chat or a support ticket from the sign-in help page and confirm your account details. Once verified, support resets the password and you are notified by email and in-app; sign in and change it again from Settings → Security.",
    category: "Account & security",
  },
  {
    question: "Can I change my username or email address?",
    answer: "Yes — contact support with your current details and the new username or email. Usernames must be 3–20 characters using lowercase letters, numbers or underscores, and emails must be unique. An administrator applies the change and notifies you when it is done.",
    category: "Account & security",
  },
  {
    question: "How do I update my phone number, country or chat handles?",
    answer: "Open Settings → Profile. You can update your phone, country, WhatsApp, Telegram and Zangi details there. Keeping these current lets our support team reach you quickly and ensures recovery or verification requests are processed without delay.",
    category: "Account & security",
  },
  {
    question: "Why was my account suspended, and how can it be restored?",
    answer: "Accounts can be suspended for security reviews, compliance checks or unusual activity. While suspended you cannot sign in. Contact support through live chat or email with your username; once the review is complete an administrator can reactivate the account and you will be notified.",
    category: "Account & security",
  },
  {
    question: "How do I switch between dark mode and light mode?",
    answer: "Use the moon and sun icons in the top bar of the public site or in the dashboard header. You can also choose a theme in Settings → Appearance. The default is dark mode, and your choice is saved on this device so the site opens in the same theme next time.",
    category: "Account & security",
  },
  {
    question: "How do I change the site language?",
    answer: "Click the flag icon in the navigation bar on desktop or in the mobile menu, then pick one of the supported languages. The public pages translate automatically and your choice is remembered on your device. Use the same menu and choose English to return to the original text. Admin pages always stay in English.",
    category: "Account & security",
  },
  {
    question: "Why did the page log me out unexpectedly?",
    answer: "Sessions expire after seven days, when you change your password, or when an administrator suspends the account. Sign in again to continue. If you are signed out repeatedly, check that your browser is not clearing cookies and that you are not using a different device or private window each time.",
    category: "Account & security",
  },
  {
    question: "How can I keep my account secure?",
    answer: "Use a strong, unique password, never share verification codes, and confirm your email and KYC details. Review your transaction history regularly and contact support immediately if you notice activity you do not recognise. Sensitive changes always trigger an email and in-app notification.",
    category: "Account & security",
  },

  // Deposits
  {
    question: "Which deposit methods can I use?",
    answer: "Open Deposits from the sidebar to see every method currently enabled by the platform, including crypto networks such as USDT, BTC, ETH and USDC. Each method shows its own address, network, minimum and fee. Always send the exact amount to the displayed address on the stated network.",
    category: "Deposits",
  },
  {
    question: "What is the minimum deposit and are there fees?",
    answer: "The minimum amount and any processing fee are shown on the Deposits page before you submit. By default the minimum is $10 with a 1% fee, but these values are controlled by the platform and may change. The exact total you must send is displayed on the payment instructions.",
    category: "Deposits",
  },
  {
    question: "How long does a deposit take to be credited?",
    answer: "Crypto deposits are credited after the network confirms the transaction and our team approves it. Most deposits are reviewed quickly, but network congestion or compliance checks can add time. You will receive an in-app notification and email as soon as the funds are added to your balance.",
    category: "Deposits",
  },
  {
    question: "My deposit is still pending. What should I do?",
    answer: "First check that the transaction has enough network confirmations and that you sent the exact amount on the correct network, including any memo or tag. If everything matches, wait for the review window shown on the deposit. If it remains pending, open a ticket with the transaction hash and a screenshot.",
    category: "Deposits",
  },
  {
    question: "I sent funds on the wrong network or to the wrong address.",
    answer: "Contact support immediately with the transaction hash, the network you used, the amount and a screenshot. Recovery depends on whether the funds are recoverable on the blockchain and may take time. Never resend funds to a different address without confirming with support first.",
    category: "Deposits",
  },
  {
    question: "I forgot to include the memo or tag on my deposit.",
    answer: "Some networks require a memo or tag to identify your account. If you left it out, open a support ticket with the transaction hash and proof of ownership. Our team can usually credit the deposit manually after verification, which may take additional time.",
    category: "Deposits",
  },
  {
    question: "Why was my deposit rejected?",
    answer: "Deposits are rejected when the amount does not match, the wrong network was used, the payment arrived after the address expired, or a compliance check failed. The reason is recorded on the deposit and sent to your notifications. Contact support if you believe the decision was made in error.",
    category: "Deposits",
  },
  {
    question: "Do I receive bonuses when I deposit?",
    answer: "Deposit bonuses depend on the campaigns currently running. Open Bonuses & Rewards in the dashboard to see active rules and your bonus balance. Bonus funds may be subject to separate terms and can be transferred to your available balance when eligible.",
    category: "Deposits",
  },

  // Withdrawals
  {
    question: "How do I withdraw funds, and what is the minimum?",
    answer: "Open Withdrawals from the sidebar, choose a payout method, enter the amount and your destination details, then submit. The minimum amount and fee are shown on the form before you confirm — by default $20 with a 1% fee. You can track every request and its status on the same page.",
    category: "Withdrawals",
  },
  {
    question: "How long do withdrawals take to process?",
    answer: "Withdrawals are reviewed by our team before payout. Once approved, the funds are sent on the selected network and the request status changes. You will receive an in-app notification and email at each step. Completing KYC first helps avoid delays.",
    category: "Withdrawals",
  },
  {
    question: "Why is my withdrawal still pending?",
    answer: "A withdrawal stays pending while it is queued for review, while compliance checks are running, or while the payout network is congested. Check the status and any note on the Withdrawals page. If it has been pending longer than the expected window, open a ticket with the request ID.",
    category: "Withdrawals",
  },
  {
    question: "My withdrawal was rejected. What happens to my money?",
    answer: "If a withdrawal is rejected, the amount is returned to your available balance and the reason is shown in your notifications. Correct the details mentioned in the reason and submit a new request, or contact support if you need clarification.",
    category: "Withdrawals",
  },
  {
    question: "I entered the wrong wallet address. Can I cancel the withdrawal?",
    answer: "Contact support immediately. A withdrawal can only be stopped while it is still pending review. Once it has been broadcast to the blockchain it cannot be reversed, so always double-check the address, network and memo before submitting.",
    category: "Withdrawals",
  },
  {
    question: "Why do I need to complete KYC before withdrawing?",
    answer: "When the platform enables KYC gating for withdrawals, verification is required to protect your account and meet anti-money-laundering obligations. Go to Settings → KYC to submit your details. If KYC is not required for withdrawals, the page will tell you that verification is optional.",
    category: "Withdrawals",
  },

  // Plans
  {
    question: "How do I choose the right auto trading plan?",
    answer: "Compare plans by trade sector, amount range, cycle duration, daily return range, payout frequency and required loyalty level. Open Explore Plans from the navigation bar to see every tier, or Auto Trading Plans in the dashboard to see which plans your level unlocks and which are recommended.",
    category: "Plans",
  },
  {
    question: "How do I activate an auto trading plan?",
    answer: "Open Auto Trading Plans, pick a sector and plan, enter an amount within the plan's minimum and maximum, and confirm. The amount is debited from your available balance and the plan becomes active immediately. You can track earnings and the remaining cycle on the dashboard.",
    category: "Plans",
  },
  {
    question: "When does a plan start earning and when are payouts credited?",
    answer: "A plan starts earning as soon as it is activated. Profit accrues over the cycle and is credited automatically according to the plan's payout frequency — daily, weekly or monthly. Each payout creates a transaction record and notification, and the schedule is shown on the plan card.",
    category: "Plans",
  },
  {
    question: "When is my original capital returned?",
    answer: "Your capital is returned to your available balance automatically when the plan cycle completes. The cycle length is shown on the plan card and in your active plans list. You do not need to request the return manually.",
    category: "Plans",
  },
  {
    question: "Can I cancel or close a plan early?",
    answer: "Auto trading plans are fixed-duration allocations and cannot be closed manually from the dashboard. In exceptional circumstances contact support; an administrator can review the plan and end it if appropriate. Normal completion returns your capital automatically.",
    category: "Plans",
  },
  {
    question: "Why is a plan locked for me?",
    answer: "Plans and trade sectors can require a minimum loyalty level. When a plan is locked, the card shows the level you need and a link to level up. You raise your level by activating plans, completing missions and growing your referral network.",
    category: "Plans",
  },
  {
    question: "What is the difference between recommended plans and all plans?",
    answer: "Recommended plans are a curated selection across trade sectors shown on the homepage to help you get started. Explore Plans lists every active plan grouped by sector, including recommended tiers, so you can compare all options before activating.",
    category: "Plans",
  },
  {
    question: "Why was my plan payout different from the advertised daily range?",
    answer: "The daily range on a plan card is an indicative range, not a fixed promise. The amount credited for each payout period depends on the plan terms and performance, and is recorded in your transaction history. Check the plan card and payout history for the exact amount credited each period.",
    category: "Plans",
  },
  {
    question: "I do not have enough balance to activate a plan. What can I do?",
    answer: "Deposit additional funds or choose a plan whose minimum fits your current available balance. Remember that the full amount you enter is debited when the plan activates, so keep enough free balance for other activity. The activation form will show an error if the amount is outside the allowed range or your balance is insufficient.",
    category: "Plans",
  },

  // SpotGride Bots
  {
    question: "What are SpotGride Bots?",
    answer: "SpotGride Bots (previously called AI Bots) are managed strategies that run automatically on your behalf. Each bot has its own daily return range, minimum and maximum allocation, and cycle length. You activate a bot, it trades the strategy, and earnings are credited on schedule with your capital returned at cycle end.",
    category: "SpotGride Bots",
  },
  {
    question: "How are SpotGride Bot earnings paid?",
    answer: "Each active bot accrues profit daily within its listed daily range. Earnings are credited to your available balance on the daily schedule, and your original capital is returned when the cycle finishes. Every payout creates a transaction record and a notification.",
    category: "SpotGride Bots",
  },
  {
    question: "Can I stop a SpotGride Bot before its cycle ends?",
    answer: "Bots run for the full cycle shown on the bot card. Early closure is not available from the dashboard, so make sure the cycle length suits you before activating. At the end of the cycle your capital is returned automatically to your available balance.",
    category: "SpotGride Bots",
  },
  {
    question: "Why can't I activate a SpotGride Bot?",
    answer: "Check that the amount is within the bot's minimum and maximum, that you have enough available balance, and that your loyalty level meets any requirement shown on the card. If KYC gating is enabled for bots, complete verification in Settings → KYC first. The activation form will display the specific reason if it cannot proceed.",
    category: "SpotGride Bots",
  },

  // Trade Portfolio
  {
    question: "How do I activate a Forex, Margin or Futures trade account?",
    answer: "Open Trade Portfolio, choose the account type you want and click Activate. Each account has a minimum balance requirement — by default $100 for Forex and Margin and $250 for Futures. Once active, the terminal opens and you can place trades.",
    category: "Trade Portfolio",
  },
  {
    question: "What is the difference between the Forex, Margin and Futures terminals?",
    answer: "Forex Trading focuses on major currency pairs. Margin Trading lets you take long or short exposure across all listed markets using leverage. Futures Trading covers contract markets such as indices, energy, metals and rates. All three let you choose a stake, direction and duration, then settle automatically.",
    category: "Trade Portfolio",
  },
  {
    question: "What durations and stake limits are available in Trade Portfolio?",
    answer: "Durations range from 5 minutes up to 7 days, depending on what the platform has enabled. The minimum and maximum stake are shown on the order ticket — by default $50 minimum and $50,000 maximum. Make sure your stake is within these limits before submitting.",
    category: "Trade Portfolio",
  },
  {
    question: "How is profit calculated on a portfolio trade?",
    answer: "Profit accrues over the duration of the trade and is shown live on your trade card. When the timer ends, the trade settles automatically: your stake plus accrued profit, minus the platform fee, is credited to your available balance. If the desk closes a trade early, the payout is based on the progress accrued at that point.",
    category: "Trade Portfolio",
  },
  {
    question: "What is the platform fee on portfolio trades?",
    answer: "The fee is a percentage of your trade amount and is displayed on the order ticket before you confirm. By default it is 2%. It is deducted from the total payout at settlement, and the exact fee is shown on your trade history entry.",
    category: "Trade Portfolio",
  },
  {
    question: "What happens if a trade is suspended or ended by the desk?",
    answer: "A suspended trade pauses profit accrual and its countdown until it is reactivated, at which point the end time is extended. A trade ended by the desk closes early and credits your stake plus the profit accrued so far, less the fee. You receive a notification and the admin note is shown on the trade.",
    category: "Trade Portfolio",
  },
  {
    question: "Why can't I open a trade?",
    answer: "Common reasons are: the trade account is not activated, your balance is below the stake amount, the stake is outside the allowed limits, trading is paused on your account, or the market has no live price. The order ticket shows a specific error message. If trading is paused, contact support.",
    category: "Trade Portfolio",
  },
  {
    question: "What does 'Trading access paused' mean?",
    answer: "An administrator has restricted new portfolio trades on your account, usually while a review is in progress. Existing trades continue unless they are separately suspended. Contact support for details; once the review is complete, trading can be restored from the admin console.",
    category: "Trade Portfolio",
  },
  {
    question: "Where can I see my closed trades and payouts?",
    answer: "Open Trade Portfolio → Trade history. You can filter and review every settled trade with its market, direction, stake, profit, fee, payout, opening time and closing status. The same entries also appear in Transactions.",
    category: "Trade Portfolio",
  },

  // KYC
  {
    question: "What information do I need to complete KYC?",
    answer: "Open Settings → KYC and provide your full name, country, phone number, document type, document number and, optionally, a photo of your document. Follow the instructions shown on the page. Make sure the details match your official documents.",
    category: "KYC & verification",
  },
  {
    question: "How long does KYC review take?",
    answer: "Submissions are reviewed by our compliance team, usually within one business day. While a submission is pending, the KYC page shows its status and you will receive an in-app notification and email when a decision is made.",
    category: "KYC & verification",
  },
  {
    question: "My KYC was declined. What should I do?",
    answer: "Open Settings → KYC to read the reason for the decision. Correct the information or upload a clearer document and submit again. If you believe the decision was incorrect, open a support ticket with your submission reference and our team will review it.",
    category: "KYC & verification",
  },
  {
    question: "Why is a feature locked until I complete KYC?",
    answer: "The platform can require verified KYC for selected features such as plans, bots, trading, Trade Portfolio, deposits, withdrawals, transfers and fund recovery. The Ambassador programme always requires verified KYC. Settings → KYC shows your status and what is currently required.",
    category: "KYC & verification",
  },
  {
    question: "Is my KYC information kept private?",
    answer: "Yes. KYC data is used only to verify your identity and meet legal obligations, is stored securely and is not shared except where required by law or our regulated partners. You can review our Privacy Policy for full details.",
    category: "KYC & verification",
  },

  // Fund recovery
  {
    question: "What is the fund recovery service?",
    answer: "Fund recovery helps clients who have lost funds through scams, fraud or mistaken transfers. You submit details of the loss — source, project name, amount, date, description and any evidence — and our team reviews whether the assets can be traced and recovered.",
    category: "Fund recovery",
  },
  {
    question: "How much does fund recovery cost, and when do I pay?",
    answer: "After the initial review, the platform shows the recovery fee for your case — a fixed amount or a percentage, depending on current settings. You only pay when the request status is 'Awaiting fee', using the wallet and network shown on the request. Never send money to anyone outside the official instructions.",
    category: "Fund recovery",
  },
  {
    question: "How long does the fund recovery process take?",
    answer: "The expected timeframe is shown on your request: by default three working days for internal reviews and five working days for external investigations. The request page tracks every stage, shows the due date and any admin note, and notifies you when the status changes.",
    category: "Fund recovery",
  },
  {
    question: "What happens after I pay the recovery fee?",
    answer: "Submit the payment reference on the request page. Our team confirms the payment and moves the request to processing. You can follow each stage on the page; when recovery is complete the outcome is recorded and you are notified.",
    category: "Fund recovery",
  },
  {
    question: "Can I have more than one recovery request open?",
    answer: "Only one active request can be processed at a time. Submit a new request once your current case is closed. All past requests remain visible in the history section of the Fund Recovery page.",
    category: "Fund recovery",
  },

  // Ambassador
  {
    question: "How do I become a VornexChain Ambassador?",
    answer: "You must have verified KYC. Open the profile menu and choose Become an Ambassador, review the programme details and fee, then submit your application. An administrator reviews it and, once approved, your account is upgraded and your ambassador dashboard, referral code and tasks become available.",
    category: "Ambassador",
  },
  {
    question: "What do Ambassadors receive?",
    answer: "Approved Ambassadors receive elevated referral commission, an ambassador dashboard, a personal referral code, access to ambassador tasks with rewards, and a programme badge. The exact privileges and commission rate are shown on the Ambassador page.",
    category: "Ambassador",
  },
  {
    question: "How do Ambassador tasks work?",
    answer: "Tasks have a target metric such as referrals or active plans. Your progress is tracked automatically and shown as a progress bar on the Ambassador page. When you reach the target, the reward is credited according to the task terms.",
    category: "Ambassador",
  },
  {
    question: "How do I leave the Ambassador programme?",
    answer: "Contact support to request a downgrade. An administrator can return your account to a standard trader account, after which ambassador privileges and tasks are removed. Your referral history and past rewards remain in your account records.",
    category: "Ambassador",
  },

  // Referrals & rewards
  {
    question: "How do referrals work?",
    answer: "Share your referral code from Referrals in the sidebar. When someone registers with your code you can earn referral commission and progress towards loyalty rewards. The Referrals page shows your code, referred users and commission history.",
    category: "Referrals & rewards",
  },
  {
    question: "How do loyalty levels work?",
    answer: "Loyalty levels are earned by activating plans, completing missions and growing your referral network. Higher levels unlock additional trade sectors and plans. Your current level and progress are shown in the dashboard and on plan cards.",
    category: "Referrals & rewards",
  },
  {
    question: "How do bonuses work?",
    answer: "Bonuses are credited through campaigns, loyalty rewards and promotions and are tracked in a separate bonus balance. Open Bonuses & Rewards to see active rules, claim eligible rewards and transfer bonus funds to your available balance when permitted.",
    category: "Referrals & rewards",
  },
  {
    question: "How do internal transfers work?",
    answer: "Open Transfers from the sidebar, enter the recipient's username or email and the amount, then confirm. Transfers move funds instantly between platform accounts and are recorded in your transaction history. Check the recipient details carefully before confirming.",
    category: "Referrals & rewards",
  },

  // Support & technical
  {
    question: "How do I contact support?",
    answer: "Open Help & Support from the sidebar to submit a ticket, or use the live chat bubble available on every page. You can also email support@vornexchain.pro. Our team replies through your notifications and by email, and you can follow every ticket from the Help page.",
    category: "Support",
  },
  {
    question: "Live chat is not loading. What should I do?",
    answer: "Refresh the page, make sure scripts or ad blockers are not blocking the chat widget, and try another browser or network. If chat still does not open, submit a support ticket from Help & Support or email us and we will respond there.",
    category: "Support",
  },
  {
    question: "Why are prices or charts not updating?",
    answer: "Refresh the page and check your internet connection. Some markets only stream during trading hours, and prices can be briefly delayed during high volatility. If a chart stays blank, open a ticket with the market symbol and the time you noticed the issue.",
    category: "Support",
  },
  {
    question: "The page looks outdated after a new update. How do I refresh it?",
    answer: "Perform a hard refresh (Ctrl+Shift+R on Windows or Cmd+Shift+R on Mac) or clear the site cache in your browser, then sign in again if needed. New pages and assets are served after each release, so refreshing ensures you are not viewing an older version.",
    category: "Support",
  },
  {
    question: "The language translation did not apply to some text. Why?",
    answer: "Translation covers public pages and skips admin pages, form inputs, code, and content marked as not translatable. Some text may appear a few seconds after the page loads while batches are translated. Refresh the page or re-select the language if a section remains in English.",
    category: "Support",
  },
  {
    question: "Why is my theme choice not remembered?",
    answer: "Your theme is stored in this browser's local storage. Private browsing, clearing site data, or switching devices resets the choice to the default dark mode. Select the moon or sun icon again to set it on the new device or browser.",
    category: "Support",
  },

  // New features & updates
  {
    question: "How will I know when a new feature is added?",
    answer: "New features are announced in several places: the notification bell in your dashboard, the Blog, our Telegram channel, and the What's new cards on your dashboard. Release announcements explain what changed and how to use the feature, and important updates are also emailed to you.",
    category: "Platform updates",
  },
  {
    question: "A new feature was announced but I cannot see it. What should I check?",
    answer: "Hard-refresh the page and sign out and back in so your session picks up the new release. Then check whether the feature requires KYC verification, a minimum loyalty level, an active trade account, or is still rolling out. If it is still missing, open a ticket and mention the feature name.",
    category: "Platform updates",
  },
  {
    question: "Why does a new feature show an error when I first use it?",
    answer: "Try refreshing once and repeating the action. If the error persists, note the exact message, the time and what you were doing, and submit a support ticket with a screenshot. Do not repeat a payment or deposit action until support confirms it is safe.",
    category: "Platform updates",
  },
  {
    question: "Why did names or layouts change after an update?",
    answer: "We occasionally rename or reorganise features to make them clearer — for example AI Bots became SpotGride Bots and Portfolio became Trade Portfolio. The functionality and your existing records are preserved. Blog announcements explain significant changes and where to find moved features.",
    category: "Platform updates",
  },
  {
    question: "How do I report a bug or suggest a new feature?",
    answer: "Open Help & Support and choose the Technical issue category, then describe the steps to reproduce the problem and attach screenshots if possible. Feature suggestions are welcome in the same form — our product team reviews every ticket.",
    category: "Platform updates",
  },
  {
    question: "What happens during platform maintenance?",
    answer: "When maintenance mode is enabled, the public site and dashboard display a maintenance page with a message and estimated completion time. Your funds and open positions are unaffected. Follow notifications or the Blog for updates, and normal access resumes automatically when maintenance ends.",
    category: "Platform updates",
  },
  {
    question: "How can I follow the roadmap and future releases?",
    answer: "Visit the About page to see our roadmap, read the Blog for release notes and product announcements, and join our Telegram channel. Dashboard notifications will alert you when each new feature goes live.",
    category: "Platform updates",
  },
];
