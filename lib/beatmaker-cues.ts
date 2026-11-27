export const beatmakerRepository = "https://github.com/jrucho/YT-Beatmaker-Cues-Desktop";
const beatmakerVersion = "1.0.8";
export const beatmakerBuild = `${beatmakerVersion}-r2`;
export const beatmakerRelease = `${beatmakerRepository}/releases/tag/v${beatmakerVersion}`;

export function beatmakerAsset(file: string) {
  return `${beatmakerRepository}/releases/download/v${beatmakerVersion}/${file}`;
}

type Download = { label: string; file: string };

export type BeatmakerPlatform = {
  name: string;
  detail: string;
  downloads: Download[];
  note?: string;
};

type Edition = {
  id: string;
  label: string;
  title: string;
  description: string;
  platforms: BeatmakerPlatform[];
};

const studio = `YT-Beatmaker-Cues-Desktop-${beatmakerBuild}`;
const standalone = `Beatmaker-Cues-Plugin-Standalone-${beatmakerBuild}`;
const plugins = `Beatmaker-Cues-Plug-ins-${beatmakerBuild}`;

export const beatmakerEditions: Edition[] = [
  {
    id: "mobile",
    label: "01 / MOBILE",
    title: "Phone & tablet",
    description: "Browse your library and play the pads by touch, in portrait or landscape.",
    platforms: [
      {
        name: "Android ARM64",
        detail: "Signed APK",
        downloads: [
          { label: "Signed APK", file: `Beatmaker-Cues-${beatmakerBuild}-Android-arm64.apk` },
        ],
      },
      {
        name: "iPhone / iPad",
        detail: "Signing required",
        note: "Includes AUv3. Sign with your own Apple team before installing; this is not an App Store download.",
        downloads: [
          { label: "Portable Xcode project · ZIP", file: `Beatmaker-Cues-Plugin-Xcode-${beatmakerBuild}.zip` },
          { label: "Unsigned IPA", file: `Beatmaker-Cues-${beatmakerBuild}-iOS-unsigned.ipa` },
        ],
      },
    ],
  },
  {
    id: "native",
    label: "02 / NATIVE",
    title: "Standalone & plug-ins",
    description: "Play the focused cue and sample-pad workspace on its own or inside your DAW.",
    platforms: [
      {
        name: "macOS",
        detail: "Universal / AU + VST3",
        downloads: [
          { label: "Standalone · ZIP", file: `${standalone}-macOS-universal.zip` },
          { label: "AU + VST3 · ZIP", file: `${plugins}-macOS-universal.zip` },
        ],
      },
      {
        name: "Windows x64",
        detail: "Standalone / VST3",
        downloads: [
          { label: "Standalone · ZIP", file: `${standalone}-Windows-x64.zip` },
          { label: "VST3 · ZIP", file: `${plugins}-Windows-x64.zip` },
        ],
      },
      {
        name: "Linux x64",
        detail: "Standalone / VST3",
        downloads: [
          { label: "VST3 + standalone · .deb", file: `${plugins}-Linux-x64.deb` },
          { label: "Standalone · ZIP", file: `${standalone}-Linux-x64.zip` },
          { label: "VST3 · ZIP", file: `${plugins}-Linux-x64.zip` },
        ],
      },
    ],
  },
  {
    id: "studio",
    label: "03 / EXPERIMENTAL",
    title: "Full desktop studio",
    description: "An experimental desktop port of the Chrome extension, with a sequencer, effects, sidechain, and live visuals.",
    platforms: [
      {
        name: "macOS",
        detail: "macOS 12+ / DMG",
        downloads: [
          { label: "Apple Silicon · DMG", file: `${studio}-macOS-arm64.dmg` },
          { label: "Intel · DMG", file: `${studio}-macOS-x64.dmg` },
        ],
      },
      {
        name: "Windows x64",
        detail: "Windows 10 / 11",
        downloads: [{ label: "Windows installer", file: `${studio}-Windows.exe` }],
      },
      {
        name: "Linux",
        detail: "x64 / ARM64",
        downloads: [
          { label: "x64 · AppImage", file: `${studio}-Linux-x64.AppImage` },
          { label: "x64 · .deb", file: `${studio}-Linux-x64.deb` },
          { label: "ARM64 · AppImage", file: `${studio}-Linux-arm64.AppImage` },
          { label: "ARM64 · .deb", file: `${studio}-Linux-arm64.deb` },
        ],
      },
    ],
  },
];
