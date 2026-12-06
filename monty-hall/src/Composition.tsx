import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useDelayRender,
} from "remotion";
import { useEffect, useState } from "react";
import "@fontsource-variable/noto-sans-sc";
import timeline from "./timeline.json";
import "./video.css";

const { shots, captions, totalFrames, music } = timeline;
const openFrames = music.cues
  .filter(({ kind }) => kind === "open")
  .map(({ frame }) => frame);
const decisionFrames = music.cues
  .filter(({ kind }) => kind === "win" || kind === "lose")
  .map(({ frame }) => frame);
const names = ["左门", "中门", "右门"];

function rise(frame: number, start: number, span = 15) {
  return interpolate(frame, [start, start + span], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
}

function Mark({ kind }: { kind: "car" | "goat" }) {
  if (kind === "car") {
    return (
      <svg aria-hidden="true" viewBox="0 0 128 96" fill="none">
        <path
          d="M15 57 27 50 40 29Q43 24 49 24H82Q87 24 92 30L105 52 114 56Q120 59 120 67V75H9V67Q9 61 15 57Z"
          fill="currentColor"
        />
        <path d="M40 49 50 33H79L91 49Z" fill="#14262D" />
        <path d="M15 62H30M99 62H115" stroke="#F1EBD9" strokeWidth="4" />
        <circle
          cx="32"
          cy="74"
          r="10"
          fill="#14262D"
          stroke="currentColor"
          strokeWidth="4"
        />
        <circle
          cx="98"
          cy="74"
          r="10"
          fill="#14262D"
          stroke="currentColor"
          strokeWidth="4"
        />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 128 96" fill="none">
      <path
        d="M42 37Q25 26 22 9Q38 14 48 29M86 37Q103 26 106 9Q90 14 80 29"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M42 39Q29 31 14 38Q23 56 41 54M86 39Q99 31 114 38Q105 56 87 54"
        fill="currentColor"
      />
      <path
        d="M41 41Q48 27 64 27Q80 27 87 41L82 67Q78 81 64 84Q50 81 46 67Z"
        fill="currentColor"
      />
      <path
        d="M59 71 64 76 69 71M52 54H56M72 54H76"
        stroke="#14262D"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M55 78 64 91 73 78" fill="currentColor" />
    </svg>
  );
}

function Door({
  index,
  open = 0,
  peek = false,
  prize = "goat",
  tag,
  tone = "neutral",
}: {
  index: number;
  open?: number;
  peek?: boolean;
  prize?: "car" | "goat";
  tag: string;
  tone?: "neutral" | "selected" | "switch";
}) {
  return (
    <div className={`door ${tone}`}>
      <div className="door-case">
        <div className="door-prize" style={{ opacity: peek ? 1 : open }}>
          <Mark kind={prize} />
          <span>{prize === "car" ? "车" : "羊"}</span>
        </div>
        <div
          className="door-panel"
          style={{
            transform: `scaleX(${1 - open * 0.92}) skewY(${open * -12}deg)`,
            opacity: peek ? 0.18 : 1 - open * 0.4,
          }}
        >
          <span className="door-number">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="door-handle" />
        </div>
      </div>
      <div className="door-tag">{tag}</div>
    </div>
  );
}

function Question() {
  const frame = useCurrentFrame();
  const open = rise(frame, openFrames[0]);
  return (
    <div className="split">
      <div>
        <div className="eyebrow">三门问题</div>
        <h1>
          剩下两扇门，
          <br />
          真的各一半？
        </h1>
      </div>
      <div className="doors" aria-label="三扇门。左门已选，右门即将打开。">
        <Door index={0} tag="左门 · 初选" tone="selected" />
        <Door
          index={1}
          tag={open > 0.65 ? "中门 · 可换" : "中门"}
          tone={open > 0.65 ? "switch" : "neutral"}
        />
        <Door
          index={2}
          tag={open > 0.65 ? "右门 · 已开" : "右门"}
          open={open}
        />
      </div>
    </div>
  );
}

function Rule() {
  const frame = useCurrentFrame();
  const open = rise(frame, openFrames[1] - shots[1].from);
  return (
    <>
      <h1 className="chapter">主持人只能开哪扇门？</h1>
      <div className="rule-example">
        <span>示例</span> 车藏在中门
      </div>
      <div
        className="doors rule-doors"
        aria-label="左门已被选，中门有车，右门有羊且未选。"
      >
        <Door index={0} tag="已被选 · 不能开" tone="selected" />
        <Door index={1} tag="车在这里 · 不能开" peek prize="car" />
        <Door index={2} tag="未选羊门 · 可以开" open={open} tone="switch" />
      </div>
    </>
  );
}

export type SampleProps = { proofNote: string };

function Proof({ proofNote }: SampleProps) {
  const frame = useCurrentFrame();
  return (
    <>
      <div className="proof-title">
        <h1 className="chapter">把三种情况排开</h1>
        <span className="proof-note">{proofNote}</span>
      </div>
      <div
        className="proof-grid"
        role="table"
        aria-label="三种等可能的藏车位置与换门的输赢"
      >
        <div className="proof-row proof-head" role="row">
          <span role="columnheader">车藏在哪</span>
          <span role="columnheader">主持人打开</span>
          <span role="columnheader">换到哪扇门</span>
          <span role="columnheader">结果</span>
        </div>
        {names.map((name, index) => {
          const opened = index === 2 ? 1 : 2;
          const target = opened === 2 ? 1 : 2;
          const win = index === target;
          const reveal = decisionFrames[index] - shots[2].from;
          return (
            <div className="proof-row proof-case" role="row" key={name}>
              <div className="proof-cell" role="cell">
                <Mark kind="car" />
                {name}
              </div>
              <div
                className="proof-cell muted"
                role="cell"
                style={{ opacity: rise(frame, reveal - 28) }}
              >
                <Mark kind="goat" />
                {names[opened]}
              </div>
              <div
                className="proof-cell teal"
                role="cell"
                style={{ opacity: rise(frame, reveal - 13) }}
              >
                → {names[target]}
              </div>
              <div
                className={win ? "win" : "loss"}
                role="cell"
                style={{ opacity: rise(frame, reveal, 11) }}
              >
                {win ? "✓ 赢" : "× 输"}
              </div>
            </div>
          );
        })}
      </div>
      <div className="proof-summary">初选固定为左门</div>
    </>
  );
}

function Result() {
  const frame = useCurrentFrame();
  return (
    <>
      <h1 className="chapter">每次都换，更容易赢车</h1>
      <div className="outcomes">
        {[
          { label: "每次都换", win: 2, tone: "switch" },
          { label: "始终留门", win: 1, tone: "selected" },
        ].map(({ label, win, tone }) => (
          <div className={`outcome ${tone}`} key={label}>
            <div className="outcome-label">{label}</div>
            <div className="ratio">
              {win}
              <span> / 3</span>
            </div>
            <div className="ratio-bars" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div className="ratio-bar" key={i}>
                  {i < win && (
                    <div
                      style={{
                        transform: `scaleX(${rise(frame, 4 + i * 12, 20)})`,
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="premise">前提 · 主持人总开未选羊门，并且总允许换门</div>
    </>
  );
}

const fontText =
  "VIBE 知识大赏 概率 三门问题剩下两扇真的各一半示例车藏在哪把三种情况排开固定为初选中门右门可换已开能主持人结果输赢羊每次容易始终留前提总允许 0123456789 ,？·/→✓×" +
  captions.map(({ text }) => text).join("");

export function MontyHall({ proofNote }: SampleProps) {
  const frame = useCurrentFrame();
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [fontHandle] = useState(() => delayRender("Load local Chinese font"));

  useEffect(() => {
    Promise.all(
      [400, 700, 900].map((weight) =>
        document.fonts.load(
          `${weight} 40px "Noto Sans SC Variable"`,
          fontText + proofNote,
        ),
      ),
    )
      .then(() => continueRender(fontHandle))
      .catch(cancelRender);
  }, [fontHandle, proofNote, continueRender, cancelRender]);

  const caption = captions.find(({ from, to }) => frame >= from && frame < to);
  if (!caption) throw new Error(`Missing caption at frame ${frame}`);

  return (
    <AbsoluteFill className="film" lang="zh-CN">
      <Audio src={staticFile("score.wav")} />
      <div className="film-header">
        <span>VIBE 知识大赏</span>
        <span>概率 / 三门问题</span>
      </div>
      <div className="stage">
        <Sequence
          name="S01 · 提问"
          from={shots[0].from}
          durationInFrames={shots[0].to - shots[0].from}
        >
          <Question />
        </Sequence>
        <Sequence
          name="S02 · 规则"
          from={shots[1].from}
          durationInFrames={shots[1].to - shots[1].from}
        >
          <Rule />
        </Sequence>
        <Sequence
          name="S03 · 枚举"
          from={shots[2].from}
          durationInFrames={shots[2].to - shots[2].from}
        >
          <Proof proofNote={proofNote} />
        </Sequence>
        <Sequence
          name="S04 · 结论"
          from={shots[3].from}
          durationInFrames={shots[3].to - shots[3].from}
        >
          <Result />
        </Sequence>
      </div>
      <div className="caption">{caption.text}</div>
      <div className="progress">
        <div style={{ transform: `scaleX(${(frame + 1) / totalFrames})` }} />
      </div>
    </AbsoluteFill>
  );
}
