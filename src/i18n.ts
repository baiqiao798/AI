/**
 * i18n initialization (English-only)
 * -----------------------------------------
 * Initialize i18next with English resources only.
 * Language is forced to 'en' and there is no language switch in the UI.
 */

import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

/**
 * getInitialLang
 * Force English only.
 */
function getInitialLang(): 'en' {
  return 'en'
}

/**
 * Translation resources
 * Note: English keys only. Chinese resources removed per product decision.
 */
const resources = {
  en: {
    translation: {
      header: {
        topGames: 'Top Games',
        language: 'Language',
        search: 'Search',
        nav: {
          home: 'Home',
          about: 'About Us',
          games: 'Games',
          support: 'Online Support',
          blog: 'Blog',
          contact: 'Contact Us',
        },
      },
      auth: {
        signIn: 'Sign In',
        signUp: 'Sign Up',
      },
      common: {
        showPassword: 'Show password',
        hidePassword: 'Hide password',
      },
      toasts: {
        welcomeBack: 'Welcome back, redirecting to Wallet…',
      },
      // Sign In page strings
      signInPage: {
        badgeShort: 'in',
        badgeText: 'Sign in to BetX',
        title: 'Welcome Back',
        subtitle: 'Enter your email and password to access your account',
        form: {
          emailLabel: 'Email',
          emailPlaceholder: 'you@example.com',
          passwordLabel: 'Password',
          passwordPlaceholder: 'At least 6 characters',
          linkToSignUp: 'No account? Create one',
        },
        errors: {
          emailRequired: 'Please enter your email',
          passwordMin: 'Password must be at least 6 characters',
          userNotFound: 'No account found for this email',
          wrongPassword: 'Incorrect password',
        },
        loading: 'Signing in…',
        securityNote: 'We use industry-standard encryption to protect your account',
      },
      // Sign Up page strings
      signUpPage: {
        badgeShort: 'up',
        badgeText: 'Create BetX Account',
        title: 'Welcome Aboard',
        subtitle: 'Three simple steps to start your crypto gaming journey',
        form: {
          emailLabel: 'Email',
          emailPlaceholder: 'you@example.com',
          passwordLabel: 'Set Password',
          passwordPlaceholder: 'At least 6 characters',
          confirmLabel: 'Confirm Password',
          confirmPlaceholder: 'Re-enter your password',
          agreePrefix: 'I have read and agree to the',
          terms: 'Terms of Service',
          privacy: 'Privacy Policy',
          linkToSignIn: 'Already have an account? Sign in',
        },
        errors: {
          emailRequired: 'Please enter your email',
          emailInvalid: 'Please enter a valid email',
          passwordMin: 'Password must be at least 6 characters',
          confirmMismatch: 'Passwords do not match',
          agree: 'Please read and accept the terms',
          emailExists: 'This email is already registered. Please sign in.',
        },
        loading: 'Creating…',
        securityNote: 'We use industry-standard encryption to protect your account',
      },
      home: {
        badge: {
          play: 'Play',
          subtitle: 'Win, And Earn Crypto',
        },
        title: {
          line1: 'The Power Of',
          prefix: 'Crypto',
          highlight: 'Gaming',
        },
        desc:
          'Welcome to BetX, the ultimate online gaming platform where every bet you place brings you closer to winning real cryptocurrency!',
        cta: {
          playGames: 'Play Games',
        },
      },
      // Games page strings
      games: {
        subtitle: 'Pick a game and start playing',
        title: {
          line1: 'Choose Your',
          prefix: 'Favorite',
          highlight: 'Game',
        },
        filters: {
          all: 'All',
          slots: 'Slots',
          dice: 'Dice',
          hilo: 'Hi-Lo',
          blackjack: 'Blackjack',
          bingo: 'Bingo',
          roulette: 'Roulette',
        },
        searchPlaceholder: 'Search games',
        stats: {
          games: 'Games',
          dailyPlays: 'Daily plays',
          avgRtp: 'Avg RTP',
        },
        sort: {
          label: 'Sort by',
          options: {
            rec: 'Recommended',
            rtpHigh: 'RTP: High to Low',
            rtpLow: 'RTP: Low to High',
            vol: 'Volatility: Low to High',
            name: 'Name A–Z',
          },
        },
        favOnly: 'Only favorites',
        empty: {
          noResults: 'No results. Try changing filters.',
          reset: 'Reset filters',
        },
      },
      about: {
        badge: 'About Us',
        subtitle: 'Who we are and what we believe',
        title: {
          line1: 'Building The Future Of',
          prefix: 'Crypto',
          highlight: 'Gaming',
        },
        desc: {
          p1: 'BetX is a next-generation crypto gaming platform committed to fairness, transparency, and thrill. We blend game craftsmanship with blockchain technology to create an experience where every win is verifiable and every reward is real.',
          p2: 'From provably-fair mechanics to high-speed payouts, our team pushes the boundaries of on-chain entertainment while keeping user safety and community growth at the core.',
        },
        cta: {
          learnMore: 'Learn More',
          backHome: 'Back Home',
        },
        gallery: {
          secure: 'Secure by design',
          fun: 'Made for fun',
          transparent: 'Transparent & auditable',
        },
        features: {
          security: {
            title: 'Bank-grade Security',
            desc: 'Multi-layer protection, cold storage, and rigorous audits ensure your assets are safe.',
          },
          fairness: {
            title: 'Provably Fair',
            desc: 'Every result is verifiable on-chain — no hidden tricks, just pure randomness.',
          },
          speed: {
            title: 'Fast Payouts',
            desc: 'Optimized settlement pipeline to deliver smooth deposits and lightning withdrawals.',
          },
          community: {
            title: 'Community First',
            desc: 'We listen, iterate, and build together with our players and creators.',
          },
        },
        stats: {
          players: 'Registered Players',
          games: 'Available Games',
          payouts: 'Total Payouts',
        },
      },
      blog: {
        badge: 'Blog',
        subtitle: 'Insights & updates from the BetX team',
        title: {
          line1: 'Latest From Our',
          prefix: 'Crypto',
          highlight: 'Gaming Blog',
        },
        intro:
          'Discover platform updates, strategy tips, and deep-dives into provably-fair mechanics. Stay ahead in crypto gaming.',
        filters: {
          all: 'All',
          news: 'News',
          guides: 'Guides',
          tips: 'Tips',
          updates: 'Updates',
        },
        cta: {
          readMore: 'Read More',
          back: 'Back to Blog',
          copyLink: 'Copy link',
        },
        toast: {
          copied: 'Link copied',
        },
        meta: {
          minRead: 'min read',
        },
        posts: {
          p1: {
            title: 'BetX v2 Goes Live: Faster Payouts, New UI',
            excerpt:
              'We just shipped a major update with a sleek interface, improved wallet flow, and lightning-fast settlements.',
          },
          p2: {
            title: 'How To Verify “Provably Fair” Results',
            excerpt:
              'A step-by-step guide to checking hashes, seeds, and outcomes. Trust the math, not the magic.',
          },
          p3: {
            title: '7 Tips To Improve Your Odds Responsibly',
            excerpt:
              'From bankroll management to variance awareness — practical advice for smarter, safer play.',
          },
          p4: {
            title: 'June Product Update: New Games & Better Rewards',
            excerpt:
              'A round-up of new releases, jackpot tuning, and loyalty improvements shipped last month.',
          },
          p5: {
            title: 'Web3 Gaming In 2025: What To Watch',
            excerpt:
              'L2 traction, modular stacks, and on-chain verifiability — trends we’re excited about.',
          },
          p6: {
            title: 'Wallet Safety 101: Keep Your Assets Secure',
            excerpt:
              'Simple habits to protect your funds: hardware wallets, permissions, and phishing hygiene.',
          },
        },
        details: {
          p1: {
            body: [
              'We are thrilled to launch BetX v2. This release focuses on speed, clarity, and trust — the three pillars of a great crypto gaming experience.',
              'You will notice a refreshed UI with cleaner navigation, a streamlined wallet flow, and instant feedback for deposits and withdrawals.',
              'Under the hood, we rebuilt the settlement pipeline to reduce confirmation latency and improve peak-time stability.',
              'This is just the start: expect more games, deeper on-chain proofs, and richer rewards rolling out over the coming weeks.',
            ],
          },
          p2: {
            body: [
              'Provably fair means anyone can verify the randomness behind a result. You do not need to trust us — you can trust the math.',
              'To verify: compare the server seed hash we publish before the game with the revealed server seed after. Combine it with your client seed and the nonce to recompute the outcome.',
              'If your recomputed result matches the on-chain reference, the round is proven fair. We provide an open-source script to help you do this quickly.',
            ],
          },
          p3: {
            body: [
              'A smarter approach beats short-term luck. Start with a clear bankroll and a stop-loss you respect.',
              'Pick games with transparent odds; understand variance and avoid chasing losses.',
              'Take breaks. Healthy pacing keeps decision quality high and makes the experience more enjoyable.',
            ],
          },
          p4: {
            body: [
              'Last month we shipped two new titles, adjusted jackpot probabilities, and extended the loyalty program tiers.',
              'We also improved mobile performance and added a quick-retry flow for congested chains.',
              'Keep the feedback coming — we iterate fast and love building with the community.',
            ],
          },
          p5: {
            body: [
              'Web3 gaming in 2025 is defined by scale: L2s are mature, and modular stacks let teams ship faster.',
              'On-chain verifiability is moving from a feature to a foundation. Players expect proofs by default.',
              'We are investing in better UX bridges and safer self-custody to bring crypto fun to more players.',
            ],
          },
          p6: {
            body: [
              'Your wallet is your vault. Use a hardware wallet for long-term storage and keep seed phrases offline.',
              'Regularly audit approvals and revoke unused permissions. Be mindful of blind signing.',
              'Beware of phishing. Always verify URLs and never share secret recovery phrases with anyone.',
            ],
          },
        },
      },
      // Contact page strings
      contact: {
        subtitle: 'We’re here to help',
        title: {
          line1: 'Get In Touch With',
          prefix: 'BetX',
          highlight: 'Support',
        },
        intro:
          'Questions about payouts, fairness proofs, or partnerships? Send us a message and we’ll reply within 24–48 hours.',
        badgeText: 'Contact Team',
        form: {
          title: 'Send us a message',
          nameLabel: 'Your Name',
          namePlaceholder: 'Jane Doe',
          emailLabel: 'Email',
          emailPlaceholder: 'you@example.com',
          subjectLabel: 'Subject',
          subjectPlaceholder: 'How can we help?',
          messageLabel: 'Message',
          messagePlaceholder: 'Tell us more about your request…',
          agreePrefix: 'I consent to the processing of my data according to the',
          privacy: 'Privacy Policy',
          send: 'Send Message',
          sendAlt: 'Email us directly',
        },
        sending: 'Sending…',
        success: 'Thanks! Your message has been sent.',
        side: {
          email: 'Email',
          phone: 'Phone',
          hours: 'Support Hours',
          hoursValue: 'Mon–Fri, 9:00–18:00 UTC',
        },
        errors: {
          nameRequired: 'Please enter your name',
          emailRequired: 'Please enter your email',
          emailInvalid: 'Please enter a valid email',
          messageRequired: 'Please enter a message (at least 10 characters)',
          agree: 'Please consent to the privacy policy',
        },
      },
      // Support page strings
      support: {
        badge: 'Support',
        subtitle: 'We’re online and ready to help',
        title: {
          line1: 'Chat With',
          prefix: 'BetX',
          highlight: 'Support',
        },
        intro:
          'Get instant help about payouts, fairness proofs, or account issues. This is a demo chat — do not enter secrets.',
        info: {
          live: 'Live support',
          liveDesc: 'Quick answers via in-app chat.',
          contact: 'More ways',
        },
        chat: {
          placeholder: 'Type your message…',
          send: 'Send',
          quick: {
            account: 'Account issue',
            payouts: 'Payouts',
            fairness: 'Provably fair',
            partnership: 'Partnership',
          },
          greeting: 'Hi! I’m BetX Assistant. How can I help today?',
          typing: 'BetX Assistant is typing…',
        },
        bot: {
          account:
            'For account issues, please ensure you are using the correct email. You can reset your password on the sign-in page. If the issue persists, contact us via the contact form.',
          payouts:
            'Payouts are processed within minutes in most cases. Network congestion may cause delays. Please verify your wallet address and check the chain status.',
          fairness:
            'All game results are provably fair. You can verify them using server seed hash, client seed, and nonce. Refer to our blog guide for a step-by-step walkthrough.',
          partnership:
            'We’d love to talk! Please send details via the contact form, and our team will get back to you shortly.',
          default:
            'Thanks! I noted your message. For complex requests, please share details via the contact form so we can follow up properly.',
        },
        prefillNote: 'Do not share secrets. Prefilled requests will appear here for you to review and edit before sending.',
      },
      // Not Found
      notFound: {
        subtitle: 'Page not found',
        title: 'This page doesn’t exist',
        desc: 'The link may be broken or the page may have been moved.',
        cta: {
          goHome: 'Back Home',
          contactSupport: 'Contact Support',
        },
      },
      // Legal
      legal: {
        badge: 'Legal',
        terms: {
          title: 'Terms of Service',
          updatedAt: 'Updated: 2025-08-01',
          sections: [
            { title: '1. Acceptance of Terms', body: 'By accessing or using BetX, you agree to be bound by these Terms of Service.' },
            { title: '2. Eligibility', body: 'You must be of legal age in your jurisdiction and comply with local laws to use our services.' },
            { title: '3. Fair Play', body: 'You agree not to manipulate outcomes or engage in fraudulent activity. We may suspend accounts for violations.' },
          ],
        },
        privacy: {
          title: 'Privacy Policy',
          updatedAt: 'Updated: 2025-08-01',
          sections: [
            { title: '1. Data We Collect', body: 'We collect account information and usage analytics to provide and improve our services.' },
            { title: '2. How We Use Data', body: 'We use your data to operate the platform, prevent abuse, and communicate important updates.' },
            { title: '3. Your Rights', body: 'You may request access, correction, or deletion of your personal data, subject to legal obligations.' },
          ],
        },
      },
      // Dice Game
      diceGame: {
        title: 'Crypto Dice',
        fair: 'Provably Fair',
        balance: 'Balance',
        betAmount: 'Bet Amount',
        winChance: 'Win Chance',
        targetUnder: 'Roll Under',
        targetOver: 'Roll Over',
        payout: 'Payout',
        potentialProfit: 'Potential Profit',
        rolling: 'Rolling…',
        roll: 'Roll',
        reveal: 'Reveal & Reseed',
        serverHash: 'Server seed hash (current)',
        lastRevealed: 'Last revealed server seed',
        clientSeed: 'Client seed',
        nonce: 'Nonce',
        history: 'History',
        noBets: 'No bets yet. Roll to start your streak.',
        verifyNote:
          'To verify a past round, recompute HMAC-SHA256(serverSeed, `{clientSeed}:{nonce}`) and map the first 4 bytes to a number in 0–99.99. Reveal the server seed above to obtain the key.',
      },
      // Wallet
      wallet: {
        badge: 'Wallet',
        subtitle: 'Asset overview & funding',
        subtitle2: 'Asset overview & funding via online support',
        gate: {
          title: 'Sign in required',
          desc: 'Please sign in to view your wallet and make deposits/withdrawals.',
        },
        stats: {
          total: 'Total Value (USD)',
          supported: 'Supported Assets',
          assetsUnit: 'assets',
        },
        quick: {
          title: 'Quick actions',
          deposit: 'Deposit',
          withdraw: 'Withdraw',
          note: 'Funding is handled via “Online Support” only. Always verify asset, network and address. We never ask for your seed phrase.',
        },
        assets: { title: 'My Assets' },
        recent: {
          title: 'Recent Activity',
          filter: { all: 'All', deposit: 'Deposits', withdraw: 'Withdrawals' },
          empty: 'No records yet.',
        },
        cta: { deposit: 'Contact support for deposit', withdraw: 'Contact support for withdrawal' },
        confirm: {
          deposit: 'Before continuing, confirm you have verified asset/network and will only use the address provided by official support.',
          withdraw: 'Before continuing, confirm your network, amount and the recipient address are correct. Transfers to wrong networks are irreversible.',
        },
        toast: { prefill: 'Template prepared. Redirecting to Support…', order: 'Order No: {{id}}' },
      },
      // Payments
      payments: {
        badge: 'Payments',
        subtitle: 'Deposit/Withdraw via online support (signed-in users only)',
        gate: { title: 'Sign in required', desc: 'Please sign in to access Payments. Deposits and withdrawals are handled via online support.' },
        hero: {
          line1: 'Funding Flow',
          line2: { prefix: 'Safely complete via', highlight: 'Online Support', suffix: '' },
          desc: 'BetX does not provide on-site addresses or cashier. All deposits and withdrawals are coordinated by online support to avoid phishing and fake addresses.',
        },
        notice: {
          title: 'Safety Tips',
          l1: 'We never ask for your seed phrase or private keys.',
          l2: 'Only contact us via the official website and in-app “Online Support”. Be cautious of private messages.',
          l3: 'Always double-check asset/network/address. Cross-chain or wrong addresses are irreversible.',
        },
        supported: { title: 'Supported assets & networks (examples)' },
        orderLabel: 'Order No: {{id}}',
        deposit: {
          title: 'Deposit',
          subtitle: 'Ask support for a dedicated address',
          s1: 'Open a request with asset/network and planned amount',
          s1tip: 'Example: USDT-TRC20, 300 USDT',
          s2: 'Support shares a dedicated address and its validity',
          s2tip: 'Only transfer to the dedicated address and keep the TxID',
          s3: 'On-chain confirmation → balance credited',
          s3tip: 'Fees and timing depend on the network',
          cta: 'Request a deposit',
        },
        withdraw: {
          title: 'Withdraw',
          subtitle: 'Submit after verifying the recipient address',
          s1: 'Start a request with asset/network, amount, address, and Memo/Tag if needed',
          s2: 'Security and risk checks',
          s2tip: 'Enable 2FA; large or unusual transfers may require KYC',
          s3: 'Processed → broadcast on-chain',
          s3tip: 'Timing depends on network congestion',
          cta: 'Request a withdrawal',
        },
        sla: {
          title: 'Estimated time & policies',
          l1: 'Typical response in 5–30 minutes during business hours.',
          l2: 'Minimum amounts, fees, and available networks are confirmed by support.',
          l3: 'KYC/AML may be required when thresholds are met or risk flags are triggered.',
          note: 'Enable 2FA and only use official channels.',
        },
        confirm: {
          deposit: 'Confirm you have verified asset and network and will only use the official address provided by support.',
          withdraw: 'Confirm your network, amount, and address are correct. Wrong-network transfers cannot be recovered.',
        },
        toast: { prefill: 'Template prepared. Redirecting to Support…', order: 'Order No: {{id}}' },
        cta: { deposit: 'Contact support for deposit', withdraw: 'Contact support for withdrawal' },
      },
    },
  },
}

const lng = getInitialLang()

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    returnEmptyString: false,
  })
  .catch(() => {
    // Safe no-op
  })

export default i18n
