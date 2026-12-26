import { linearTiming, TransitionSeries } from "@remotion/transitions";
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

export const TRANSITION = 15;
const t = linearTiming({ durationInFrames: TRANSITION });

export const DapinExplainer = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence name="Intro" durationInFrames={105}>
      <Intro />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={t} />
    <TransitionSeries.Sequence name="Masalah" durationInFrames={120}>
      <Problem />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={t} />
    <TransitionSeries.Sequence name="Catat pinjaman" durationInFrames={165}>
      <NewLoan />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={t} />
    <TransitionSeries.Sequence name="Jadwal cicilan" durationInFrames={165}>
      <Schedule />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={t} />
    <TransitionSeries.Sequence name="Bukti pembayaran" durationInFrames={135}>
      <Proof />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={t} />
    <TransitionSeries.Sequence name="Kontak" durationInFrames={135}>
      <Contact />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={t} />
    <TransitionSeries.Sequence name="Backup" durationInFrames={135}>
      <Backup />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={t} />
    <TransitionSeries.Sequence name="Outro" durationInFrames={120}>
      <Outro />
    </TransitionSeries.Sequence>
  </TransitionSeries>
);
