import { AbsoluteFill, useCurrentFrame } from "remotion";
import { glide, mix } from "../motion/presets";

export const mechanisms = [
  ["MotionAggregate", "聚合", "局部如何组成整体", "Assembly"],
  ["MotionBranch", "分流", "看清每一条路径的去向", "Routing"],
  ["MotionMatrix", "矩阵", "沿着行与列定位交点", "Intersection"],
  ["MotionWave", "传播", "观察距离带来的时间差", "Propagation"],
  ["MotionLayers", "分层", "从重叠轮廓中辨认结构", "Separation"],
] as const;
export const defaults = { count: 9, spread: 100, accent: "#c2fa77" };
export function scene(index: number) {
  return function Mechanism({
    count = 9,
    spread = 100,
    accent = defaults.accent,
  }: Partial<typeof defaults> = {}) {
    const frame = useCurrentFrame();
    const n = Math.max(3, Math.min(13, Math.round(count)));
    const radius = Math.max(60, Math.min(120, spread)) * 2.2;
    const [, title, note, en] = mechanisms[index];
    const progress = glide(frame, 20, 201);
    const range = Array.from({ length: n }, (_, i) => i);
    const mid = (n - 1) / 2;
    const pitch = (radius * 2) / n;
    const white = "#f4f5eb";
    return (
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 55% 45%,#232b2c,#0e1114 73%)",
          color: white,
          fontFamily: "Arial,sans-serif",
        }}
      >
        <svg viewBox="0 0 720 960">
          <defs>
            <pattern
              id="dots"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="12" cy="12" r="1.3" fill="#ffffff28" />
            </pattern>
          </defs>
          <rect width="720" height="960" fill="url(#dots)" />
          <g
            fontFamily="monospace"
            fontSize="18"
            fill={accent}
            letterSpacing="3"
          >
            <text x="50" y="65">
              MF / STUDY 0{index + 1}
            </text>
            <text x="670" y="65" textAnchor="end">
              {String(frame).padStart(3, "0")} F
            </text>
          </g>
          <text x="46" y="160" fontSize="76" letterSpacing="-4" fill={white}>
            {en}
          </text>
          <g transform="translate(360 490)">
            {index === 4
              ? range.map((i) => {
                  const y = (i - mid) * pitch * 0.83 * progress;
                  return (
                    <g
                      key={i}
                      transform={
                        "translate(0 " + y + ") scale(.92 .39) rotate(45)"
                      }
                    >
                      <rect
                        x="-175"
                        y="-175"
                        width="350"
                        height="350"
                        rx="22"
                        stroke={i === Math.floor(mid) ? accent : white}
                        strokeWidth="3"
                        fill={i === Math.floor(mid) ? accent : "#252c32"}
                        fillOpacity=".75"
                      />
                      <circle
                        r="86"
                        fill="none"
                        stroke="#090e13"
                        strokeWidth="16"
                      />
                    </g>
                  );
                })
              : index === 1
                ? range.map((i) => {
                    const y = (i - mid) * pitch,
                      t = glide(frame, 15 + i * 5, 173 + i * 5);
                    return (
                      <g key={i}>
                        <path
                          d={"M-245 0 C0 0 0 " + y + " 245 " + y}
                          stroke="#606969"
                          fill="none"
                          strokeWidth="2"
                        />
                        <circle
                          cx={245 * (t ** 3 - (1 - t) ** 3)}
                          cy={y * t * t * (3 - 2 * t)}
                          r="11"
                          fill={i % 2 ? white : accent}
                        />
                      </g>
                    );
                  })
                : range.flatMap((i) =>
                    range.map((j) => {
                      const k = i * n + j,
                        a = k * 2.39996,
                        r = radius * Math.sqrt((k + 1) / (n * n));
                      const t = glide(
                        frame,
                        10 + (50 * k) / (n * n),
                        156 + (50 * k) / (n * n),
                      );
                      const x = (i - mid) * pitch,
                        y = (j - mid) * pitch;
                      const wave = glide(
                        frame,
                        Math.hypot(i, j) * 8,
                        Math.hypot(i, j) * 8 + 64,
                      );
                      const row = j === Math.floor(mid),
                        col = i === Math.floor(n * 0.68);
                      const intensity =
                        index === 2
                          ? row && col
                            ? glide(frame, 131, 181)
                            : row
                              ? glide(frame, 20, 88) * 0.62
                              : col
                                ? glide(frame, 83, 141) * 0.62
                                : 0
                          : index === 3
                            ? wave
                            : t;
                      return (
                        <g
                          key={k}
                          transform={
                            "translate(" +
                            (index === 0 ? mix(Math.cos(a) * r, x, t) : x) +
                            " " +
                            (index === 0 ? mix(Math.sin(a) * r, y, t) : y) +
                            ")"
                          }
                        >
                          <circle
                            r={pitch * (0.12 + 0.21 * intensity)}
                            fill={index === 0 && k % 4 ? white : accent}
                            opacity={0.22 + 0.78 * intensity}
                          />
                          {index === 3 && wave > 0 && wave < 1 && (
                            <circle
                              r={pitch * wave}
                              fill="none"
                              stroke={accent}
                              opacity={1 - wave}
                            />
                          )}
                          {index === 2 && row && col && (
                            <circle
                              r={pitch * 0.46}
                              stroke={white}
                              strokeWidth="3"
                              fill="none"
                              opacity={intensity}
                            />
                          )}
                        </g>
                      );
                    }),
                  )}
          </g>
          <text x="50" y="844" fill={white} fontSize="32">
            {title} / {note}
          </text>
          <path d="M50 890H670" stroke="#ffffff38" strokeWidth="4" />
          <path
            d={"M50 890h" + 620 * progress}
            stroke={accent}
            strokeWidth="4"
          />
        </svg>
      </AbsoluteFill>
    );
  };
}
export const experiments = mechanisms.map(([id], index) => ({
  id,
  component: scene(index),
}));
