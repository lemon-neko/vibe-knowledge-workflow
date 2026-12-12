import { experiments } from "./Mechanisms";
import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  glide,
  handoffOpacity,
  sampleCamera,
  sampleImpact,
} from "../motion/presets";

const ink = "#edf7ef";
const dim = "#a0b5ac";
const green = "#bafb8d";
const red = "#ff947d";

function Study({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: ReactNode;
}) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 100% 0%, #234338, #101b19 62%)",
        color: ink,
        padding: 58,
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          fontFamily: "monospace",
          fontSize: 18,
          letterSpacing: 4,
          color: green,
        }}
      >
        MOTION FOUNDRY
      </div>
      <div
        style={{
          fontFamily: "Georgia, serif",
          fontSize: 66,
          margin: "28px 0 16px",
          letterSpacing: -3,
        }}
      >
        {title}
      </div>
      <div style={{ color: dim, fontSize: 23, maxWidth: 530, lineHeight: 1.4 }}>
        {note}
      </div>
      <div
        style={{
          position: "absolute",
          inset: "328px 58px 152px",
          border: "1px solid #3a564b",
          overflow: "hidden",
          background: "#0c1613",
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 94,
          insetInline: 58,
          height: 2,
          background: "#344b41",
        }}
      >
        <div
          style={{
            width: `${(frame / (durationInFrames - 1)) * 100}%`,
            height: 2,
            background: green,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 56,
          insetInline: 58,
          display: "flex",
          justifyContent: "space-between",
          color: dim,
          font: "17px monospace",
        }}
      >
        <span>FRAME STUDY</span>
        <span>{(frame / fps).toFixed(2)} s</span>
      </div>
    </AbsoluteFill>
  );
}

const candles = [47, 60, 49, 78, 69, 84, 58, 32, 48, 65, 53, 90, 83];
const wide = { x: 4, y: 62, span: 7 };
const tight = { x: 9, y: 65, span: 5.5 };

export function StableCamera() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const camera = sampleCamera(
    frame,
    [{ from: fps, to: 2.8 * fps, previous: wide, target: tight }],
    wide,
  );
  return (
    <Study
      title="Stable tracking"
      note="The chart ticks continuously. The camera follows the timeline."
    >
      <svg width="100%" height="100%" viewBox="0 0 600 480">
        {[96, 168, 240, 312, 384].map((y) => (
          <line key={y} x1={0} x2={600} y1={y} y2={y} stroke="#2a4239" />
        ))}
        <line
          x1={300}
          x2={300}
          y1={65}
          y2={400}
          stroke="#a0b5ac"
          strokeDasharray="4 7"
        />
        {candles.map((base, index) => {
          const x = 300 + ((index - camera.x) * 600) / camera.span;
          const open = 240 + (camera.y - (candles[index - 1] ?? 40)) * 2.8;
          const live = base + Math.sin(frame / 5 + index) * 4;
          const close = 240 + (camera.y - live) * 2.8;
          const color = close <= open ? green : red;
          return (
            <g key={index}>
              <line
                x1={x}
                x2={x}
                y1={Math.min(open, close) - 19}
                y2={Math.max(open, close) + 18}
                stroke={color}
              />
              <rect
                x={x - 12}
                y={Math.min(open, close)}
                width={24}
                height={Math.max(3, Math.abs(open - close))}
                fill={color}
                rx={2}
              />
            </g>
          );
        })}
        <text x={22} y={36} fill={dim} fontSize={16} fontFamily="monospace">
          LIVE SIGNAL / CAMERA ANCHOR
        </text>
      </svg>
    </Study>
  );
}

export function BeatImpact() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beat = Math.round(1.6 * fps);
  const { push, sweep } = sampleImpact(frame, beat, fps);
  return (
    <Study
      title="Beat impact"
      note="Hold the frame, then spend the motion on a single beat."
    >
      <AbsoluteFill
        style={{
          display: "grid",
          placeItems: "center",
          scale: 1 + 0.17 * push,
          filter: `blur(${1.9 * push * (1 - sweep)}px)`,
        }}
      >
        <div
          style={{
            border: `1px solid ${frame < beat ? "#4b665b" : green}`,
            padding: "30px 32px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              font: "16px monospace",
              color: dim,
              letterSpacing: 5,
              marginBottom: 14,
            }}
          >
            SIGNAL ACQUIRED
          </div>
          <strong
            style={{
              fontSize: 67,
              letterSpacing: -3,
              color: frame < beat ? ink : green,
            }}
          >
            {frame < beat ? "STANDBY" : "IGNITION"}
          </strong>
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          insetInline: 0,
          top: sweep * 500 - 30,
          height: 54,
          opacity: push,
          background: "linear-gradient(transparent, #bafb8d91, transparent)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 26,
          left: 24,
          font: "16px monospace",
          color: dim,
        }}
      >
        BEAT @ {(beat / fps).toFixed(2)} s
      </div>
    </Study>
  );
}

export function CaptionHandoff() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = glide(frame, Math.round(1.6 * fps), Math.round(1.9 * fps));
  const { outgoing, incoming } = handoffOpacity(progress);
  return (
    <Study
      title="Caption handoff"
      note="Let each line finish before the next takes the same space."
    >
      <div
        style={{
          position: "absolute",
          insetInline: 28,
          top: "28%",
          height: 180,
          borderBlock: "1px solid #344b41",
        }}
      >
        <div
          style={{
            position: "absolute",
            insetInline: 0,
            top: 24,
            opacity: outgoing,
            translate: `0 ${-24 * progress}px`,
          }}
        >
          <div style={{ color: dim, font: "20px monospace" }}>
            01 / OBSERVATION
          </div>
          <div style={{ marginTop: 14, font: "46px Georgia, serif" }}>
            The signal drops.
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            insetInline: 0,
            top: 24,
            opacity: incoming,
            translate: `0 ${29 * (1 - progress)}px`,
          }}
        >
          <div style={{ color: green, font: "20px monospace" }}>
            02 / CONSEQUENCE
          </div>
          <div style={{ marginTop: 14, font: "46px Georgia, serif" }}>
            The pattern holds.
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 26,
          left: 24,
          font: "16px monospace",
          color: dim,
        }}
      >
        FIXED READING AREA
      </div>
    </Study>
  );
}

export const motionStudies = [
  ...experiments,
  { id: "MotionStableCamera", component: StableCamera },
  { id: "MotionBeatImpact", component: BeatImpact },
  { id: "MotionCaptionHandoff", component: CaptionHandoff },
];
