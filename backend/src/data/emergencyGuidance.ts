export const EMERGENCY_GUIDANCE = {
  helpline: {
    name: "National Cyber Crime Helpline (India)",
    number: "1930",
    availability: "24x7 toll-free",
    description:
      "Call 1930 immediately if you suspect financial cyber fraud or digital arrest coercion. Early reporting increases the chance of freezing fraudulent transfers.",
  },
  portal: {
    name: "National Cyber Crime Reporting Portal",
    url: "https://cybercrime.gov.in/",
    description:
      "File an official online cybercrime complaint with transaction reference numbers, screenshots, and caller details.",
  },
  immediateSteps: [
    {
      step: 1,
      title: "Pause the transfer and disconnect",
      detail:
        "Hang up any video or voice call demanding urgent payment. No genuine police officer, CBI official, judge, or bank employee will keep you on a video call to demand money.",
    },
    {
      step: 2,
      title: "Contact a trusted person",
      detail:
        "Speak with a family member, close friend, or colleague immediately. Scammers rely on secrecy and isolation to prevent you from verifying their claims.",
    },
    {
      step: 3,
      title: "Call your bank immediately",
      detail:
        "If money was already transferred or credentials were shared, contact your bank's official fraud helpline to freeze accounts, block UPI/cards, and raise a chargeback dispute.",
    },
    {
      step: 4,
      title: "Report on 1930 and cybercrime.gov.in",
      detail:
        "Report the incident within the golden hour with UTR/transaction IDs, beneficiary account details, phone numbers, and chat screenshots.",
    },
  ],
  neverShare: [
    "One-Time Passwords (OTPs)",
    "UPI PINs or MPINs",
    "Net banking passwords or ATM PINs",
    "CVV numbers or card expiry details",
    "Remote screen-sharing access (AnyDesk, TeamViewer, etc.)",
  ],
  redFlags: [
    "Claims of 'Digital Arrest' over WhatsApp, Skype, or video calls",
    "Threats of immediate arrest, frozen bank accounts, or court warrants unless you pay",
    "Requests to transfer funds to a 'verification account' or 'RBI/CBI safe account'",
    "Strict instructions not to inform your family, friends, or bank branch",
    "Extreme time pressure demanding payment within minutes",
  ],
  disclaimer:
    "SafePay AI provides educational safety guidance and simulated risk analysis. Always verify emergencies through official government and banking channels.",
};
