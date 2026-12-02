export const numberedSections = {
  salthick: { number: "01", label: "Featured release" },
  tracklist: { number: "02", label: "Tracklist" },
  play: { number: "03", label: "Live tools" },
  about: { number: "04", label: "About" },
  projects: { number: "05", label: "Projects" },
  releases: { number: "06", label: "Latest releases" },
} as const;

export type NumberedSectionId = keyof typeof numberedSections;
