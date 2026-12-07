import { useEffect, useState } from "react";
import { Easing, interpolate, useDelayRender } from "remotion";
import "@fontsource-variable/noto-sans-sc";

export function rise(frame: number, start: number, span = 15) {
  return interpolate(frame, [start, start + span], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
}

export function useFilmFont(characters: string) {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Load local Chinese font"));

  useEffect(() => {
    Promise.all(
      [400, 700, 900].map((weight) =>
        document.fonts.load(
          `${weight} 40px "Noto Sans SC Variable"`,
          characters,
        ),
      ),
    )
      .then(() => continueRender(handle))
      .catch(cancelRender);
  }, [handle, characters, continueRender, cancelRender]);
}
