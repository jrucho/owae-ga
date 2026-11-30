// Reverse of the supplied list, not sorted by publication date.
export const visualReels = [
  "DR9dEMBDD29",
  "DSa-sx4jAmn",
  "DVy428MjJDQ",
  "DRNdvCUjBVE",
  "DRKiCLujBMI",
  "DQ1qFZqjFY0",
  "DQsh6gpCLDV",
  "DQhdzzDjDx4",
  "DQSJK7xDPO6",
  "DPfF2fMCPgk",
  "DPcqWrQiCa-",
  "DPcnwiZiGxo",
  "DPWrJbfDKiM",
] as const;

// These reels have a cover and a link but no local MP4.
export const instagramOnlyReels: ReadonlySet<string> = new Set([
  "DPfF2fMCPgk",
  "DPcqWrQiCa-",
  "DPcnwiZiGxo",
  "DPWrJbfDKiM",
]);
