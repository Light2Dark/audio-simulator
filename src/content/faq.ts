export type FaqItem = {
  question: string;
  answer: string;
};

export const faq: readonly FaqItem[] = [
  {
    question: "What does Audition simulate?",
    answer:
      "Audition estimates how headphones change what you hear using lab measurements. It compares playback tuning, noise isolation across ANC modes and fit trials, and a ten-band equalizer against six environment recordings.",
  },
  {
    question: "Which headphones can I compare?",
    answer:
      "Playback tuning covers AirPods Max, AirPods Pro 2, Bose 700, Bose QC45, Bose QC Ultra, Sennheiser Momentum 4, Sony WH-1000XM5, and Sony WH-1000XM6. Isolation measurements cover AirPods Max, Bose 700, AirPods Pro (1st gen), Sony WH-1000XM3, Huawei FreeBuds Pro, and Dolby Dimension.",
  },
  {
    question: "Are the simulations accurate?",
    answer:
      "The simulation estimates differences from static lab measurements. Playback curves are approximate tonal comparisons, and isolation filters average sound across directions for a fixed lab setup. Your own fit, adaptive noise control, wind, comfort, and listening setup can change what you hear.",
  },
  {
    question: "Does Audition upload my audio files?",
    answer:
      "No. Audio processing runs on your device with the Web Audio API. Files you open stay in your browser and are not uploaded.",
  },
  {
    question: "Where do the measurements and audio come from?",
    answer:
      "Noise-control measurements come from the Hannover headphone dataset by Schlieper, Preihs, and Peissig (CC BY-SA 3.0). Playback tuning curves come from AutoEq snapshots of RTINGS, Super Review, and Kuulokenurkka measurements. Environment and demo audio use CC0 recordings from Freesound and Wikimedia Commons.",
  },
];
