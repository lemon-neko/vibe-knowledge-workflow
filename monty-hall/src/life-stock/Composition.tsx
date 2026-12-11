import type { CSSProperties } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { useFilmFont } from "../film-font";
import { rise } from "../motion/curves";
import { mix } from "../motion/presets";
import { ageWindow, scoreWindow, turnProgress } from "./camera";
import { colorOf, down, LocalChart } from "./LocalChart";
import "./life-stock.css";

type LifeTimeline = {
  totalFrames: number;
  presentation?: string;
  subject: {
    name: string;
    fictional: boolean;
    heading?: string;
    birthYear?: number;
  };
  captions: {
    from: number;
    to: number;
    age: number;
    close: number;
    high: number;
    low: number;
    title: string;
    text: string;
    timeLabel?: string;
  }[];
  shots: {
    id: string;
    from: number;
    to: number;
    label: string;
    shortLabel?: string;
  }[];
  music: {
    beats: { frame: number }[];
    cues: {
      frame: number;
      accent?: {
        label: string;
        leadFrames: number;
        riseFrames: number;
        holdFrames: number;
        referenceAge: number;
        camera?: string;
        sign?: string;
        prepareFrame?: number;
      };
    }[];
  };
};

export function createLifeStock(timeline: LifeTimeline, soundtrack: string) {
  const { captions: events, shots, music, subject, totalFrames } = timeline;
  const market = timeline.presentation === "market";
  const firstClose = events[0].close;
  const beatFrames = new Set(music.beats.map(({ frame }) => frame));
  const accents = music.cues.flatMap(({ frame, accent }) =>
    accent ? [{ ...accent, frame }] : [],
  );
  const releaseFrames = 8;
  const candles = events.map((event, index) => {
    const previous = events[index - 1];
    const open = previous?.close ?? firstClose;
    if (
      (previous &&
        (event.age <= previous.age || !beatFrames.has(event.from))) ||
      ![event.age, event.close, event.high, event.low].every(Number.isFinite) ||
      event.age < 0 ||
      event.low <= 0 ||
      event.low > Math.min(open, event.close) ||
      event.high < Math.max(open, event.close)
    ) {
      throw new Error(`Invalid life event at frame ${event.from}`);
    }
    return {
      ...event,
      open,
      moveFrames:
        accents.find(({ frame }) => frame === event.from)?.riseFrames ?? 11,
    };
  });

  const step = 20;
  const lower =
    Math.floor(Math.min(...candles.map(({ low }) => low)) / step) * step;
  const upper = Math.max(
    lower + step,
    Math.ceil(Math.max(...candles.map(({ high }) => high)) / step) * step,
  );
  const lastAge = candles[candles.length - 1].age;
  const signed = (value: number) =>
    `${value < 0 ? "−" : "+"}${Math.abs(value)}`;

  const characters =
    "人物虚构真实经历的一生人生K线生活叙事指数局部走势较上一节点岁年红涨绿跌指数为创作设定非股价起点回撤前高低点如果把的创业经历画成？近期纪事均线0123456789.%+−↑↓→·–";
  const eventCharacters = events
    .map(({ title, text, timeLabel }) => title + text + (timeLabel ?? ""))
    .join("");
  const chapterCharacters = shots
    .map(({ label, shortLabel }) => label + (shortLabel ?? ""))
    .join("");
  const accentCharacters = accents
    .map(({ label, sign }) => label + (sign ?? ""))
    .join("");

  return function LifeStock({ recoveryLabel }: { recoveryLabel?: string }) {
    const frame = useCurrentFrame();
    useFilmFont(
      characters +
        eventCharacters +
        chapterCharacters +
        accentCharacters +
        subject.name +
        (subject.heading ?? "") +
        (recoveryLabel ?? ""),
    );
    const index = events.filter(({ from }) => from <= frame).length - 1;
    const event = candles[index];
    const chapter = shots.find(({ from, to }) => frame >= from && frame < to);
    if (!event || !chapter)
      throw new Error(`Missing life event at frame ${frame}`);
    const accent = accents.find(
      (cue) =>
        frame >= (cue.prepareFrame ?? cue.frame - cue.leadFrames) &&
        frame < cue.frame + cue.riseFrames + cue.holdFrames + releaseFrames,
    );
    const hit = accent?.frame ?? frame;
    const lead = hit - (accent?.leadFrames ?? 0);
    const settle = hit + (accent?.riseFrames ?? 0);
    const release = settle + (accent?.holdFrames ?? 0);
    const waiting = frame < hit;
    const anticipation =
      waiting && accent?.prepareFrame !== undefined
        ? rise(frame, accent.prepareFrame, lead - accent.prepareFrame)
        : Number(waiting);
    const emphasis =
      accent && !waiting ? 1 - rise(frame, release, releaseFrames) : 0;
    const impact = accent && !waiting ? 1 - rise(frame, hit, 8) : 0;
    const reference =
      accent && !waiting
        ? candles.find(({ age }) => age === accent.referenceAge)
        : undefined;
    const change = event.close - event.open;
    const motion =
      accent?.camera && !waiting
        ? turnProgress(frame - hit, event.moveFrames, change < 0)
        : rise(frame, event.from, event.moveFrames);
    const value = mix(event.open, event.close, motion);
    const history = candles.slice(0, index + 1);
    const peak = Math.max(...history.map(({ close }) => close));
    const drawdown = (1 - value / peak) * 100;
    const push = accent?.camera === "push";
    const pull = accent?.camera === "pull";
    const follow =
      accent && !waiting
        ? motion
        : rise(frame, event.from, Math.min(20, event.to - event.from));
    const followAge = mix(
      candles[index - 1]?.age ?? event.age,
      event.age,
      follow,
    );
    const normalSpan = index === 0 ? mix(16, 22, rise(frame, 0, 42)) : 22;
    const ageSpan = waiting
      ? mix(normalSpan, 14, anticipation)
      : mix(
          normalSpan,
          pull ? mix(14, 24, motion) : mix(14, 13, motion),
          emphasis,
        );
    const historyShare =
      0.64 + (pull && !waiting ? 0.16 * motion * emphasis : 0);
    const scoreFocus = waiting
      ? anticipation * (push ? 0.45 : 0.13)
      : emphasis * (pull ? mix(0.13, 0.48, motion) : mix(0.45, 1, motion));
    const ages = ageWindow(
      event.age,
      followAge,
      lastAge,
      ageSpan,
      historyShare,
    );
    const scores = scoreWindow(value, lower, upper, scoreFocus);
    if (pull && reference) {
      const recoveryFloor = Math.max(lower, reference.close - 10);
      scores.from = mix(
        scores.from,
        Math.min(scores.from, recoveryFloor),
        emphasis * motion,
      );
    }
    const chapterLabel =
      chapter.id === "S03" && recoveryLabel ? recoveryLabel : chapter.label;
    const color = colorOf(change);
    let progressFrame = frame;
    if (waiting && frame >= lead) progressFrame = lead;
    else if (accent && !waiting && frame >= settle)
      progressFrame = settle + (frame - settle) * (1 - emphasis);
    const recent = market
      ? history
          .slice(0, -1)
          .filter(({ age }) => age >= ages.from)
          .slice(-2)
          .reverse()
      : [];
    const intro =
      market && frame < events[0].to
        ? 1 - rise(frame, events[0].to - 13, 12)
        : 0;

    return (
      <AbsoluteFill
        className={market ? "life-film life-market" : "life-film"}
        lang="zh-CN"
        style={{ "--move-color": color } as CSSProperties}
      >
        <Audio src={staticFile(soundtrack)} />
        <div
          className="life-light"
          style={{
            opacity: anticipation * 0.09 + emphasis * 0.28 + impact * 0.34,
          }}
        />
        <header
          className="life-header"
          style={{ translate: `0px ${-20 * emphasis}px` }}
        >
          <div className="life-meta">
            <span className="life-series">人生 K 线</span>
            <span>{subject.fictional ? "人物虚构" : "真实经历"}</span>
          </div>
          <h1>
            {subject.name}
            <span>{subject.heading ?? "的一生"}</span>
          </h1>
        </header>
        <div className="life-ticker">
          <div>
            <div className="life-label">
              {subject.fictional ? "生活指数" : "叙事指数"}
            </div>
            <div className="life-number" style={{ scale: 1 + impact * 0.065 }}>
              {Math.round(value)}
            </div>
            <div className="life-change">
              {index === 0
                ? `起点 ${firstClose}`
                : `${change < 0 ? "↓" : change > 0 ? "↑" : "·"} ${signed(Math.round(value) - event.open)} 较上一节点`}
            </div>
          </div>
          <div className="life-age">
            {event.timeLabel ? (
              <span className="life-age-label">{event.timeLabel}</span>
            ) : subject.birthYear !== undefined ? (
              <>
                <span>{subject.birthYear + event.age}</span> 年
              </>
            ) : (
              <>
                <span>{event.age}</span> 岁
              </>
            )}
          </div>
        </div>
        <div
          className="life-chart"
          data-age-from={ages.from}
          data-age-to={ages.to}
        >
          <LocalChart
            history={history}
            ages={ages}
            scores={scores}
            value={value}
            motion={motion}
            emphasis={emphasis}
            pulse={impact}
            reference={reference}
            sign={accent?.sign}
            firstClose={firstClose}
            birthYear={subject.birthYear}
            timeLabel={event.timeLabel}
            lastAge={lastAge}
            eventTitle={market ? event.title : undefined}
          />
        </div>
        {market && (
          <div className="life-phases" aria-label="经历阶段">
            {shots.map(({ id, label, shortLabel }) => (
              <span
                key={id}
                aria-current={id === chapter.id ? "step" : undefined}
              >
                {shortLabel ?? label}
              </span>
            ))}
          </div>
        )}
        <section
          className="life-event"
          style={{
            translate: `0px ${14 * (1 - rise(frame, event.from - 1, 10))}px`,
          }}
        >
          <div className="life-event-meta">
            <span className={emphasis > 0 ? "life-accent" : undefined}>
              {emphasis > 0 ? accent?.label : chapterLabel}
            </span>
            {reference && change > 0 ? (
              <span className="life-comparison">
                较低点 {signed(Math.round(value) - reference.close)}
              </span>
            ) : (
              drawdown >= 30 && (
                <span className="life-comparison" style={{ color: down }}>
                  较前高回撤 {drawdown.toFixed(1)}%
                </span>
              )
            )}
          </div>
          <h2>{event.title}</h2>
          <div className="life-caption">{event.text}</div>
        </section>
        {recent.length > 0 && (
          <ol className="life-recent" aria-label="近期纪事">
            {recent.map(({ age, title, timeLabel, open, close }) => (
              <li key={age}>
                <time>
                  {timeLabel ??
                    (subject.birthYear === undefined
                      ? `${age} 岁`
                      : subject.birthYear + age)}
                </time>
                <span>{title}</span>
                <span style={{ color: colorOf(close - open) }}>
                  {signed(close - open)}
                </span>
              </li>
            ))}
          </ol>
        )}
        <div className="life-progress">
          <div style={{ scale: `${(progressFrame + 1) / totalFrames} 1` }} />
        </div>
        {intro > 0 && (
          <AbsoluteFill className="life-question" style={{ opacity: intro }}>
            <div
              className="life-question-copy"
              style={{ translate: `0px ${24 * (1 - rise(frame, 0, 16))}px` }}
            >
              <p>
                如果把<strong>{subject.name}</strong>的经历
              </p>
              <p>
                画成 <strong>K 线</strong>？
              </p>
              <div>{events[0].text}</div>
            </div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    );
  };
}
