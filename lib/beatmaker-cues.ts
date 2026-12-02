export const beatmakerRepository = "https://github.com/jrucho/YT-Beatmaker-Cues-Desktop";
export const beatmakerChromeRepository = "https://github.com/jrucho/YTbeatmakercues-v2";
export const beatmakerVersion = "1.0.9";
export const beatmakerRelease = `${beatmakerRepository}/releases/tag/v${beatmakerVersion}`;
export const beatmakerStudioDownloads = `${beatmakerRepository}/blob/v${beatmakerVersion}/docs/release-${beatmakerVersion}-notes.md#full-desktop-studio`;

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
  title: string;
  platforms: BeatmakerPlatform[];
};

const standalone = `Beatmaker-Cues-Plugin-Standalone-${beatmakerVersion}`;
const plugins = `Beatmaker-Cues-Plug-ins-${beatmakerVersion}`;

export const beatmakerEditions: Edition[] = [
  {
    id: "native",
    title: "Standalone & plug-ins",
    platforms: [
      {
        name: "macOS",
        detail: "Universal / AU + VST3",
        note: "These builds are ad hoc signed, not notarized.",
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
    id: "mobile",
    title: "Phone & tablet",
    platforms: [
      {
        name: "Android ARM64",
        detail: "Signed APK",
        downloads: [
          { label: "Signed APK", file: `Beatmaker-Cues-${beatmakerVersion}-Android-arm64.apk` },
        ],
      },
      {
        name: "iPhone / iPad",
        detail: "Signing required",
        note: "Includes AUv3. Sign with your own Apple team before installing; this is not an App Store download.",
        downloads: [
          { label: "Portable Xcode project · ZIP", file: `Beatmaker-Cues-Plugin-Xcode-${beatmakerVersion}.zip` },
          { label: "Unsigned IPA", file: `Beatmaker-Cues-${beatmakerVersion}-iOS-unsigned.ipa` },
        ],
      },
    ],
  },
];
