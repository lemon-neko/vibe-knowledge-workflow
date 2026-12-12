import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Thumbnail } from "@remotion/player";
import { motionStudies } from "../src/lab/Studies";
import assert from "node:assert/strict";
for (const { component, id } of motionStudies) {
  const render = (frame, count = 7) =>
    renderToStaticMarkup(
      <Thumbnail
        component={component}
        inputProps={{ count }}
        compositionWidth={720}
        compositionHeight={960}
        durationInFrames={252}
        fps={60}
        frameToDisplay={frame}
        style={{ width: 720, height: 960 }}
      />,
    );
  const mid = render(123);
  for (const frame of [251, 0, 65, 183])
    assert.doesNotMatch(render(frame), /NaN|Infinity/);
  assert.equal(mid, render(123));
  assert.notEqual(mid, render(0));
  if (id === "MotionAggregate") assert.notEqual(mid, render(123, 5));
  console.log(id, "OK");
}
