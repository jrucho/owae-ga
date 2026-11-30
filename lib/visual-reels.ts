// Reverse of the supplied list, not sorted by publication date.
const visualReels = [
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

// Keep these off the strip until their local MP4s are available.
const reelsWithoutVideo = new Set<string>([
  "DPfF2fMCPgk",
  "DPcqWrQiCa-",
  "DPcnwiZiGxo",
  "DPWrJbfDKiM",
]);

export const playableReels = visualReels.filter((code) => !reelsWithoutVideo.has(code));
