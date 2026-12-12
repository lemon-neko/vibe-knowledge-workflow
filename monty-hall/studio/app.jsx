
function Screening(){
 return <iframe title="谁在向右走？" src="./wave.html" style={{border:0,width:"100%",height:"calc(100dvh - 70px)"}}/>
}
import React, { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Player, Thumbnail } from "@remotion/player";
import { motionStudies } from "../src/lab/Studies";
import { defaults, mechanisms, palette, cues } from "../src/lab/Mechanisms";
import films from "../src/films.json";
import "./style.css";
const titles = [
  ...mechanisms.map((m) => m[1]),
  "稳定跟拍",
  "关键落拍",
  "字幕交接",
];
const config = {
  compositionWidth: 720,
  compositionHeight: 960,
  durationInFrames: 252,
  fps: 60,
};
function Lab() {
  const [screen,screening]=useState(false);
 const [index, select] = useState(0),
    [projects, show] = useState(false);
  const [params, set] = useState({}),
    [message, tell] = useState("");
  const player = useRef(null);
  const { id, component } = motionStudies[index];
  const editable = index < mechanisms.length;
  const base={...defaults,accent:palette[index]??defaults.accent};
 const values=params[id]??base;
  const change = (v) => {
    set({ ...params, [id]: v });
    tell("");
  };
  const command =
    "npm run lab:render -- " +
    id +
    " renders/" +
    id +
    ".mp4" +
    (editable ? " --props='" + JSON.stringify(values) + "'" : "");
  function step(delta) {
    const p = player.current;
    p.pause();
    p.seekTo(Math.max(0, Math.min(251, p.getCurrentFrame() + delta)));
  }
  function variant(save) {
    try {
      if (save) {
        localStorage.setItem(id, JSON.stringify(values));
        tell("已保存至此浏览器");
      } else {
        const v = JSON.parse(localStorage.getItem(id));
        if (!v) return tell("还未保存版本");
        if (
          !Number.isInteger(v.count) || v.count<3 || v.count>13 || v.spread<60 || v.spread>120 || typeof v.accent!=="string" ||
          !Number.isInteger(v.spread) ||
          !/^#[0-9a-f]{6}$/i.test(v.accent)
        )
          return tell("参数格式错误");
        change({ count: v.count, spread: v.spread, accent: v.accent });
      }
    } catch {
      tell("本地存储不可用");
    }
  }
  return (
    <>
      <header>
        <strong>◢ Motion Foundry</strong>
        <button className={!screen&&!projects ? "on" : ""} onClick={() => {screening(false);show(false)}}>
          动效实验室
        </button>
        <button className={!screen&&projects ? "on" : ""} onClick={() => {screening(false);show(true)}}>
          作品登记
        </button>
        <button className={screen?"on":""} onClick={()=>screening(true)}>动态样片</button><small>STUDIO　/　02</small>
      </header>
      {screen?<Screening/>:projects ? (
        <article>
          <h1>作品登记</h1>
          <a style={{color:"#9ce7cc",fontSize:21}} href="./avoidance.html">▶ 第一期 · 为什么越想努力，反而越想逃避？</a>
          <p>在 monty-hall 目录准备好配乐后运行以下命令，检查关键帧。</p>
          {Object.entries(films).map(([key, film]) => (
            <section key={key}>
              <h2>{film.composition}</h2>
              {film.timeline}
              {key==="avoidance"?<pre>npm run lab:render -- AvoidanceReview renders/avoidance-review.mp4</pre>:<pre>npm run review -- --film {key}</pre>}
            </section>
          ))}
        </article>
      ) : (
        <main>
          <nav>
            <h3>STUDIES　/　08</h3>
            {motionStudies.map((m, i) => (
              <button
                key={m.id}
                className={i === index ? "active" : ""}
                onClick={() => {
                  select(i);
                  tell("");
                }}
              >
                <Thumbnail
                  {...config}
                  component={m.component}
                  inputProps={params[m.id]??{}} frameToDisplay={[79,117,164,98,158,126,98,109][i]}
                  style={{ width: 45, height: 60 }}
                />
                <span>
                  {titles[i]}
                  <small>{m.id.slice(6)}</small>
                </span>
              </button>
            ))}
          </nav>
          <div className="stage">
            <div className="canvas">
              <Player
                key={id}
                {...config}
                component={component}
                inputProps={editable ? values : {}}
                ref={player}
                controls
                loop
                autoPlay={
                  !matchMedia("(prefers-reduced-motion: reduce)").matches
                }
                style={{ height: "100%", width: "100%" }}
              />
            </div>
            <footer>
              <button onClick={() => step(-1)}>− 1 帧</button>
              <button onClick={() => player.current.toggle()}>
                播放 / 暂停
              </button>
              <button onClick={() => step(1)}>+ 1 帧</button>
            </footer>
          </div>
          <aside>
            <h3>INSPECTOR</h3>
            <h2>{titles[index]}</h2>
 {editable&&<><p>{mechanisms[index][2]}</p><div className="marks">{cues[index].map(([f,name])=><button key={f} onClick={()=>{player.current.pause();player.current.seekTo(f)}}>{name}<small>{f}f</small></button>)}</div></>}
            <small>720 × 960　 /　60 FPS　 /　4.2 S</small>
            {editable ? (
              <section>
                {[
                  [
                    "count",
                    index === 1
                      ? "路径数量"
                      : index === 4
                        ? "层数"
                        : "每边数量",
                    3,
                    13,
                  ],
                  ["spread", "展开范围 (%)", 60, 120],
                ].map(([k, label, min, max]) => (
                  <label key={k}>
                    {label}
                    <b>{values[k]}</b>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      value={values[k]}
                      onChange={(e) =>
                        change({ ...values, [k]: +e.target.value })
                      }
                    />
                  </label>
                ))}
                <label>
                  强调色
                  <input
                    type="color"
                    value={values.accent}
                    onChange={(e) =>
                      change({ ...values, accent: e.target.value })
                    }
                  />
                </label>
                <button className="save" onClick={() => variant(true)}>
                  保存
                </button>{" "}
                <button onClick={() => variant(false)}>读取</button>{" "}
                <button onClick={() => change(base)}>重置</button>
                <p role="status">{message}</p>
              </section>
            ) : (
              <p>原版镜头实验 · 固定参数</p>
            )}
            <section>
              <h3>导出 MP4</h3>
              <p>在 monty-hall 目录运行</p>
              <code>{command}</code>
              <button
                onClick={async (e) => {
                  const el = e.currentTarget;
                  try {
                    await navigator.clipboard.writeText(command);
                    el.textContent = "已复制";
                  } catch {
                    el.textContent = "请手动复制上方命令";
                  }
                }}
                key={command}
              >
                复制命令
              </button>
            </section>
          </aside>
        </main>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<Lab />);
