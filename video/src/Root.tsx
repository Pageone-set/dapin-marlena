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
      <Composition id="Intro" component={Intro} durationInFrames={105} {...size} />
      <Composition id="Masalah" component={Problem} durationInFrames={120} {...size} />
      <Composition id="CatatPinjaman" component={NewLoan} durationInFrames={165} {...size} />
      <Composition id="JadwalCicilan" component={Schedule} durationInFrames={165} {...size} />
      <Composition id="BuktiPembayaran" component={Proof} durationInFrames={135} {...size} />
      <Composition id="Kontak" component={Contact} durationInFrames={135} {...size} />
      <Composition id="Backup" component={Backup} durationInFrames={135} {...size} />
      <Composition id="Outro" component={Outro} durationInFrames={120} {...size} />
    </Folder>
    {/* 1080 frame adegan − 7 transisi × 15 frame = 975 frame (32,5 detik). */}
    <Composition id="DapinExplainer" component={DapinExplainer} durationInFrames={975} {...size} />
  </>
);
