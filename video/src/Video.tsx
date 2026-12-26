import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { Audio } from "@remotion/media";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { Backup } from "./scenes/Backup";
import { Contact } from "./scenes/Contact";
import { Intro } from "./scenes/Intro";
import { NewLoan } from "./scenes/NewLoan";
import { Outro } from "./scenes/Outro";
import { Problem } from "./scenes/Problem";
import { Proof } from "./scenes/Proof";
import { Schedule } from "./scenes/Schedule";
import { AbsoluteFill, staticFile } from "remotion";

export const TRANSITION = 15;
const t = linearTiming({ durationInFrames: TRANSITION });

// Durasi adegan disamakan dengan awal tiap kalimat di voiceover.mp3 (ElevenLabs, 36,7 detik).
export const DapinExplainer = () => (
  <AbsoluteFill>
    <Audio name="Voiceover" src={staticFile("voiceover.mp3")} />
    <TransitionSeries>
      <TransitionSeries.Sequence name="Intro" durationInFrames={163}>
        <Intro />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t} />
      <TransitionSeries.Sequence name="Masalah" durationInFrames={121}>
        <Problem />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={t}
      />
      <TransitionSeries.Sequence name="Catat pinjaman" durationInFrames={213}>
        <NewLoan />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={t}
      />
      <TransitionSeries.Sequence name="Jadwal cicilan" durationInFrames={172}>
        <Schedule />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={t}
      />
      <TransitionSeries.Sequence name="Bukti pembayaran" durationInFrames={132}>
        <Proof />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={t}
      />
      <TransitionSeries.Sequence name="Kontak" durationInFrames={144}>
        <Contact />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t} />
      <TransitionSeries.Sequence name="Backup" durationInFrames={137}>
        <Backup />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t} />
      <TransitionSeries.Sequence name="Outro" durationInFrames={148}>
        <Outro />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
