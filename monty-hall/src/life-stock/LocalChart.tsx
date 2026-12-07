type Candle = {
  age: number;
  open: number;
  close: number;
  high: number;
  low: number;
};

type Bounds = { from: number; to: number };

const plot = { left: 66, right: 791, top: 118, bottom: 566 };
const ink = "#fff0da";
const muted = "#a7abae";
export const down = "#77e8bd";
export const colorOf = (change: number) =>
  change < 0 ? down : change > 0 ? "#ff826b" : ink;

function ticks({ from, to }: Bounds, by: number) {
  const first = Math.ceil(from / by) * by;
  return Array.from(
    { length: Math.floor((to - first) / by) + 1 },
    (_, i) => first + i * by,
  );
}

const fade = (distance: number, span: number) =>
  Math.min(1, Math.max(0, distance / span));

export function LocalChart({
  history,
  ages,
  scores,
  value,
  motion,
  emphasis,
  pulse,
  reference,
  sign,
  firstClose,
  birthYear,
  timeLabel,
  lastAge,
  eventTitle,
}: {
  history: Candle[];
  ages: Bounds;
  scores: Bounds;
  value: number;
  motion: number;
  emphasis: number;
  pulse: number;
  reference?: Candle;
  sign?: string;
  firstClose: number;
  birthYear?: number;
  timeLabel?: string;
  lastAge: number;
  eventTitle?: string;
}) {
  const market = eventTitle !== undefined;
  const current = history[history.length - 1];
  const x = (age: number) =>
    plot.left +
    ((age - ages.from) / (ages.to - ages.from)) * (plot.right - plot.left);
  const y = (score: number) =>
    plot.bottom -
    ((score - scores.from) / (scores.to - scores.from)) *
      (plot.bottom - plot.top);
  const spotX = x(current.age);
  const spotY = y(value);
  const color = colorOf(current.close - current.open);
  const first = history.findIndex(({ age }) => age >= ages.from);
  const visible = history.slice(first);
  const trace = history.slice(Math.max(0, first - 1));
  const coordinates = ({ age, close }: Candle) =>
    `${x(age)} ${y(age === current.age ? value : close)}`;
  const line = `M ${trace.map(coordinates).join(" L ")}`;
  const focus = reference && trace.filter(({ age }) => age >= reference.age);
  const movingAverage = market
    ? trace.map((candle, i) => {
        const index = history.length - trace.length + i;
        const points = history.slice(Math.max(0, index - 2), index + 1);
        const mean =
          points.reduce(
            (sum, point) => sum + (point === current ? value : point.close),
            0,
          ) / points.length;
        return `${x(candle.age)} ${y(mean)}`;
      })
    : [];
  const refVisible =
    reference && reference.age >= ages.from && reference.age <= ages.to;
  const offset = birthYear ?? 0;
  const axisEnd =
    birthYear === undefined ? ages.to : Math.min(ages.to, lastAge);
  const range = `${offset + Math.max(0, Math.ceil(ages.from))}–${offset + Math.floor(axisEnd)} ${birthYear === undefined ? "岁" : "年"}`;
  const currentTime =
    timeLabel ??
    (birthYear === undefined
      ? `${current.age} 岁`
      : String(birthYear + current.age));
  const markerWidth = timeLabel ? 122 : birthYear === undefined ? 84 : 103;
  const years = ticks({ from: offset + ages.from, to: offset + axisEnd }, 5);
  const tagWidth = eventTitle
    ? Math.max(148, Math.min(390, Array.from(eventTitle).length * 25 + 32))
    : 0;
  const tagOnRight = spotX + 22 + tagWidth <= plot.right;
  const tagX = tagOnRight
    ? spotX + 22
    : Math.max(plot.left + 8, spotX - 22 - tagWidth);
  const tagY = Math.min(plot.bottom - 57, Math.max(plot.top + 12, spotY - 68));

  return (
    <svg
      viewBox="0 0 922 730"
      role="img"
      aria-label={`当前节点 ${currentTime}，指数 ${Math.round(value)}，显示 ${range}`}
    >
      <defs>
        <clipPath id="life-local-plot">
          <rect
            x={plot.left}
            y={plot.top}
            width={plot.right - plot.left}
            height={plot.bottom - plot.top}
          />
        </clipPath>
        <linearGradient id="life-local-fill" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={color} stopOpacity={market ? ".11" : ".23"} />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect
        x="1"
        y="1"
        width="920"
        height="728"
        rx="26"
        fill={market ? "#0c141d" : "#11161c"}
        stroke="#35373b"
        strokeWidth="2"
      />
      <text x="34" y="59" fill={ink} fontSize="31" fontWeight="700">
        局部走势
      </text>
      {market && (
        <g fill="#d6bb80" stroke="#d6bb80">
          <path d="M 203 50 H 241" strokeWidth="3" />
          <text x="253" y="58" fontSize="23" stroke="none">
            3 节点均线
          </text>
        </g>
      )}
      <text x="888" y="59" textAnchor="end" fill={muted} fontSize="27">
        {range}
      </text>
      <path d="M 34 83 H 888 M 34 650 H 888" stroke="#32353a" strokeWidth="2" />

      {ticks(scores, 20).map((score) => (
        <g
          key={score}
          opacity={fade(
            Math.min(y(score) - plot.top, plot.bottom - y(score)),
            18,
          )}
        >
          <path
            d={`M ${plot.left} ${y(score)} H ${plot.right}`}
            stroke="#252c33"
            strokeWidth="2"
          />
          <text
            x="837"
            y={y(score) + 8}
            fill={muted}
            fontSize="24"
            opacity={fade(Math.abs(spotY - y(score)) - 21, 13)}
          >
            {score}
          </text>
        </g>
      ))}
      {years
        .map((year) => year - offset)
        .map((age) => (
          <g
            key={age}
            opacity={fade(
              Math.min(x(age) - plot.left, plot.right - x(age)),
              35,
            )}
          >
            <path
              d={`M ${x(age)} ${plot.top} V ${plot.bottom}`}
              stroke="#242c33"
              strokeWidth="2"
            />
            <text
              x={x(age)}
              y="616"
              textAnchor="middle"
              fill={muted}
              fontSize="24"
              opacity={fade(
                Math.abs(spotX - x(age)) - (markerWidth / 2 + 10),
                20,
              )}
            >
              {age + offset}
            </text>
          </g>
        ))}

      <g clipPath="url(#life-local-plot)">
        <rect
          x={spotX - 25}
          y={plot.top}
          width="50"
          height={plot.bottom - plot.top}
          fill={color}
          opacity={0.065 + 0.09 * emphasis}
        />
        {firstClose >= scores.from && firstClose <= scores.to && (
          <path
            d={`M ${plot.left} ${y(firstClose)} H ${plot.right}`}
            stroke="#8c745b"
            strokeWidth="2"
            strokeDasharray="7 8"
          />
        )}
        {trace.length > 1 && (
          <>
            <path
              d={`${line} V ${plot.bottom} H ${x(trace[0].age)} Z`}
              fill="url(#life-local-fill)"
            />
            <path
              d={line}
              stroke="#e2cdb5"
              strokeOpacity={market ? ".29" : ".61"}
              strokeWidth="3"
              fill="none"
            />
          </>
        )}
        {movingAverage.length > 1 && (
          <path
            d={`M ${movingAverage.join(" L ")}`}
            fill="none"
            stroke="#d6bb80"
            strokeOpacity=".8"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        )}
        {focus && focus.length > 1 && (
          <g
            opacity={emphasis}
            fill="none"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d={`M ${focus.map(coordinates).join(" L ")}`}
              strokeWidth="18"
              opacity=".19"
            />
            <path
              d={`M ${focus.map(coordinates).join(" L ")}`}
              strokeWidth="4"
            />
          </g>
        )}
        {refVisible && (
          <path
            d={`M ${x(reference.age)} ${y(reference.close)} H ${spotX}`}
            stroke={color}
            strokeWidth="2"
            strokeDasharray="5 8"
            opacity={emphasis * 0.68}
          />
        )}
        <path
          d={`M ${plot.left} ${spotY} H ${plot.right}`}
          stroke={color}
          strokeWidth="2"
          strokeDasharray="7 8"
          opacity=".59"
        />
        {visible.map((candle) => {
          const active = candle.age === current.age;
          const amount = active ? motion : 1;
          const trackX = x(candle.age);
          const openY = y(candle.open);
          const closeY = y(active ? value : candle.close);
          const width = active ? 31 : 23;
          const paint = colorOf(candle.close - candle.open);
          const hollow = market && candle.close > candle.open;
          return (
            <g key={candle.age} opacity={active ? 1 : 0.83 - emphasis * 0.24}>
              <path
                d={`M ${trackX} ${y(candle.open + (candle.high - candle.open) * amount)} V ${y(candle.open + (candle.low - candle.open) * amount)}`}
                stroke={paint}
                strokeWidth="3.5"
              />
              <rect
                className={market && active ? "life-candle-current" : undefined}
                x={trackX - width / 2}
                y={Math.min(openY, closeY) - 1}
                width={width}
                height={Math.max(3, Math.abs(openY - closeY))}
                rx={market ? "1.5" : "3"}
                fill={hollow ? "#1d1a20" : paint}
                stroke={hollow ? paint : undefined}
                strokeWidth={hollow ? "3" : undefined}
              />
            </g>
          );
        })}
        {!!emphasis && (
          <circle
            cx={spotX}
            cy={spotY}
            r={20 + pulse * 44}
            fill="none"
            stroke={color}
            strokeWidth="3"
            opacity={0.53 * emphasis}
          />
        )}
        <circle
          cx={spotX}
          cy={spotY}
          r="8"
          fill={ink}
          stroke={color}
          strokeWidth="3.5"
        />
      </g>

      {eventTitle && (
        <g>
          <path
            d={`M ${spotX} ${spotY} L ${tagOnRight ? tagX : tagX + tagWidth} ${tagY + 32}`}
            fill="none"
            stroke={color}
            strokeOpacity=".8"
            strokeWidth="2.2"
          />
          <rect
            x={tagX}
            y={tagY}
            width={tagWidth}
            height="51"
            rx="7"
            fill="#111c28"
            stroke={color}
            strokeOpacity=".7"
            strokeWidth="1.8"
          />
          <text
            x={tagX + tagWidth / 2}
            y={tagY + 34}
            textAnchor="middle"
            fill={ink}
            fontSize="25"
            fontWeight="700"
          >
            {eventTitle}
          </text>
        </g>
      )}

      <rect x="815" y={spotY - 20} width="79" height="40" rx="9" fill={color} />
      <text
        x="854"
        y={spotY + 10}
        textAnchor="middle"
        fill="#14161a"
        fontSize="27"
        fontWeight="900"
      >
        {Math.round(value)}
      </text>
      <rect
        x={spotX - markerWidth / 2}
        y="588"
        width={markerWidth}
        height="39"
        rx="7"
        fill={color}
      />
      <text
        x={spotX}
        y="615"
        textAnchor="middle"
        fill="#14161a"
        fontSize="25"
        fontWeight="900"
      >
        {currentTime}
      </text>
      <text
        x="34"
        y="698"
        fill={reference ? color : muted}
        fontSize="28"
        fontWeight={reference ? "700" : "400"}
      >
        {reference ? `${reference.close} → ${Math.round(value)}` : "红涨绿跌"}
      </text>
      {sign && (
        <g opacity={emphasis}>
          <rect
            x="356"
            y="668"
            width="196"
            height="48"
            rx="8"
            fill="#24252a"
            stroke={color}
            strokeOpacity=".7"
          />
          <text
            x="454"
            y="701"
            textAnchor="middle"
            fill={ink}
            fontSize="27"
            fontWeight="700"
          >
            {sign}
          </text>
        </g>
      )}
      <text x="888" y="698" textAnchor="end" fill={muted} fontSize="27">
        {birthYear === undefined ? "指数为创作设定" : "叙事指数 · 非股价"}
      </text>
    </svg>
  );
}
