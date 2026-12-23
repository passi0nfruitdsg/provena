export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "copyright",
    question: "Do I keep copyright if I list my content?",
    answer:
      "Yes. Listing does not transfer your copyright. You grant specific access under conditions you set, and can remove files at any time.",
  },
  {
    id: "security",
    question: "How secure is my content?",
    answer:
      "Files are encrypted at rest and in transit. Access is logged per request with buyer identity and timestamp, so you can see every team that accessed your work and when.",
  },
  {
    id: "payouts",
    question: "How do payouts work?",
    answer:
      "Provena calculates your earnings from verified usage receipts each month and sends payment directly to the bank account you register. USD, EUR, and NGN are supported at launch.",
  },
  {
    id: "cost",
    question: "What does it cost to list?",
    answer:
      "Free to upload and list. Provena takes a 10% platform fee only when you earn — deducted before payout, so you never pay if no one accesses your work.",
  },
  {
    id: "buyer-control",
    question: "Can I control which AI companies access my work?",
    answer:
      "Yes. You can block specific buyers, require manual approval for each access request, or limit licensing to specific training or evaluation use types.",
  },
  {
    id: "removal",
    question: "What happens to my files if I leave?",
    answer:
      "You can remove any file at any time. Within 24 hours it is pulled from all buyer access with no long-term lock-in or residual commitments.",
  },
  {
    id: "billing",
    question: "How does AI team billing work?",
    answer:
      "Pay-As-You-Go teams are billed per verified access event, while Growth tier teams are billed monthly. Consolidated invoices with itemised usage receipts are included across tiers.",
  },
];
