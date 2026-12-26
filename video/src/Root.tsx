import { Composition, Folder } from "remotion";
import { Backup } from "./scenes/Backup";
import { Contact } from "./scenes/Contact";
import { Intro } from "./scenes/Intro";
import { NewLoan } from "./scenes/NewLoan";
import { Outro } from "./scenes/Outro";
import { Problem } from "./scenes/Problem";
import { Proof } from "./scenes/Proof";
import { Schedule } from "./scenes/Schedule";
import { FPS, H, W } from "./theme";
import { DapinExplainer } from "./Video";

const size = { width: W, height: H, fps: FPS };

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Adegan">
      <Composition id="Intro" component={Intro} durationInFrames={163} {...size} />
      <Composition id="Masalah" component={Problem} durationInFrames={121} {...size} />
      <Composition id="CatatPinjaman" component={NewLoan} durationInFrames={213} {...size} />
      <Composition id="JadwalCicilan" component={Schedule} durationInFrames={172} {...size} />
      <Composition id="BuktiPembayaran" component={Proof} durationInFrames={132} {...size} />
      <Composition id="Kontak" component={Contact} durationInFrames={144} {...size} />
      <Composition id="Backup" component={Backup} durationInFrames={137} {...size} />
      <Composition id="Outro" component={Outro} durationInFrames={148} {...size} />
    </Folder>
    {/* 1230 frame adegan − 7 transisi × 15 frame = 1125 frame (37,5 detik), mengikuti voiceover. */}
    <Composition id="DapinExplainer" component={DapinExplainer} durationInFrames={1125} {...size} />
  </>
);
