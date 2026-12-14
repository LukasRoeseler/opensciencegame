import { useEffect, useState } from 'react';
import { DAYS } from './data/days';
import { loadSave, writeSave, type SaveData } from './lib/save';
import { sound } from './utils/sound';
import { Desk, type DayResult } from './components/Desk';
import { DayIntro, EndScreen, HowToScreen, ReportScreen, TitleScreen, starsFor } from './components/Screens';

type Screen = 'title' | 'howto' | 'intro' | 'play' | 'report' | 'end';

export function App() {
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [screen, setScreen] = useState<Screen>('title');
  const [dayIdx, setDayIdx] = useState(0);
  const [result, setResult] = useState<DayResult | null>(null);
  const [run, setRun] = useState(0);

  useEffect(() => {
    sound.muted = save.muted;
  }, [save.muted]);

  useEffect(() => writeSave(save), [save]);

  // ?day=3 jumps straight into a day (handy for seminars)
  useEffect(() => {
    const d = Number(new URLSearchParams(window.location.search).get('day'));
    if (d >= 1 && d <= DAYS.length) {
      setDayIdx(d - 1);
      setScreen('intro');
    }
  }, []);

  const nextDay = Math.max(0, DAYS.findIndex((d) => !save.stars[d.id]));
  const update = (patch: Partial<SaveData>) => setSave((s) => ({ ...s, ...patch }));

  const startDay = (idx: number) => {
    setDayIdx(idx);
    setScreen(save.howtoSeen ? 'intro' : 'howto');
  };

  const onDone = (r: DayResult) => {
    const st = starsFor(r);
    setSave((s) => ({
      ...s,
      stars: { ...s.stars, [r.dayId]: Math.max(st, s.stars[r.dayId] ?? 0) },
      best: { ...s.best, [r.dayId]: Math.max(r.score, s.best[r.dayId] ?? 0) },
    }));
    setResult(r);
    setScreen('report');
  };

  const day = DAYS[dayIdx];

  switch (screen) {
    case 'howto':
      return (
        <HowToScreen
          onGo={() => {
            update({ howtoSeen: true });
            setScreen('intro');
          }}
        />
      );
    case 'intro':
      return (
        <DayIntro
          day={day}
          onGo={() => {
            sound.playClick();
            setRun((r) => r + 1);
            setScreen('play');
          }}
        />
      );
    case 'play':
      return (
        <Desk
          key={`${day.id}-${run}`}
          day={day}
          tutorial={dayIdx === 0 && !save.tutorialDone}
          muted={save.muted}
          onToggleMute={() => update({ muted: !save.muted })}
          onExit={() => setScreen('title')}
          onDone={onDone}
          onTutorialDone={() => update({ tutorialDone: true })}
        />
      );
    case 'report':
      return result ? (
        <ReportScreen
          result={result}
          isLast={dayIdx === DAYS.length - 1}
          onRetry={() => {
            setRun((r) => r + 1);
            setScreen('play');
          }}
          onNext={() => {
            if (dayIdx === DAYS.length - 1) setScreen('end');
            else {
              setDayIdx(dayIdx + 1);
              setScreen('intro');
            }
          }}
        />
      ) : null;
    case 'end':
      return <EndScreen stars={save.stars} onHome={() => setScreen('title')} />;
    default:
      return (
        <TitleScreen
          stars={save.stars}
          nextDay={nextDay}
          onPlay={() => startDay(nextDay)}
          onPick={startDay}
          onHowTo={() => setScreen('howto')}
        />
      );
  }
}
