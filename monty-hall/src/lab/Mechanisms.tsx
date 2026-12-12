import { AbsoluteFill, useCurrentFrame } from "remotion";
import { glide, mix } from "../motion/presets";

export const mechanisms = [
  ["MotionAggregate", "聚合", "局部如何组成整体", "Assembly"],
  ["MotionBranch", "分流", "看清每一条路径的去向", "Routing"],
  ["MotionMatrix", "矩阵", "沿着行与列定位交点", "Intersection"],
  ["MotionWave", "传播", "观察距离带来的时间差", "Propagation"],
  ["MotionLayers", "分层", "从重叠轮廓中辨认结构", "Separation"],
] as const;
export const palette=["#d6ff65","#ff8158","#99baff","#55ead7","#ffb774"];
export const cues=[
 [[12,"螺旋"],[116,"归位"],[208,"成阵"]],
 [[10,"源点"],[121,"分流"],[236,"抵达"]],
 [[65,"选行"],[128,"选列"],[181,"交点"]],
 [[12,"激发"],[101,"扩散"],[212,"覆盖"]],
 [[12,"堆叠"],[104,"展开"],[201,"剖面"]]
] as const;
export const defaults = { count: 9, spread: 100, accent: "#c2fa77" };
export function scene(index: number) {
  return function Mechanism({
    count = 9,
    spread = 100,
    accent = palette[index],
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
          background: "radial-gradient(ellipse at 55% 45%,#19222b,#080d13 73%)",
          color: white,
          fontFamily: "Arial,sans-serif",
        }}
      >
        <svg viewBox="0 0 720 960">
          <defs>
            <pattern
              id={"dots"+index}
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="12" cy="12" r="1.3" fill="#ffffff14" />
            </pattern>
          </defs>
          <rect width="720" height="960" fill={"url(#dots"+index+")"} />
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
                  const focus=i===Math.floor(mid);
                  const shift=glide(frame,104,187);
                  const y=(i-mid)*pitch*(.08+.62*progress)+Math.sign(i-Math.floor(mid))*33*shift;
                  return (
                    <g
                      key={i}
                      transform={
                        "translate("+(focus?54*shift:0)+" " + y + ") scale(.92 .35) rotate("+(45-9*progress)+")"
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
                        strokeWidth="10"
                      />
                      {[110,143].map(r=><rect key={r} x={-r} y={-r} width={2*r} height={2*r} rx="14" fill="none" stroke={focus?"#101318":accent} opacity=".6" strokeWidth="2"/>)} 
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
                          stroke="#465058"
                          fill="none"
                          strokeWidth="2"
                        />
                        <circle
                          cx="245" cy={y} r="9" fill={t>.99?accent:"#111a22"} stroke={accent} strokeWidth="2"/>
                        <path d={"M-245 0 C0 0 0 "+y+" 245 "+y} fill="none" stroke={i%2?white:accent} pathLength="1" strokeDasharray="1 1" strokeDashoffset={1-t} opacity=".65" strokeWidth="3"/>
                        <circle cx={245 * (t ** 3 - (1 - t) ** 3)}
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
                        a = k * 2.39996 + frame*.011,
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
                        Math.hypot(i, j)*98/(n-1),
                        Math.hypot(i, j)*98/(n-1)+64,
                      );
                      const row = j === Math.floor(mid),
                        col = i === Math.floor(n * 0.68);
                      const intensity =
                        index === 2
                          ? row && col
                            ? glide(frame, 131, 181)
                            : row
                              ? glide(frame, 10+45*i/n, 40+45*i/n) * 0.62
                              : col
                                ? glide(frame, 75+38*j/n, 104+38*j/n) * 0.62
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
                          {index===0&&<path d={`M0 0l${Math.sin(a)*r*.18*(1-t)} ${-Math.cos(a)*r*.18*(1-t)}`} stroke={k%4?white:accent} opacity=".5" strokeWidth={pitch*.045}/>}
                          {index===2?<rect x={-.35*pitch} y={-.35*pitch} width={pitch*.7} height={pitch*.7} rx={pitch*.1} fill={row&&col?accent:white} opacity={.09+.9*intensity}/>:<circle
                            r={pitch * (0.12 + 0.21 * intensity)}
                            fill={index === 0 && k % 4 ? white : accent}
                            opacity={0.22 + 0.78 * intensity}
                          />}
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
