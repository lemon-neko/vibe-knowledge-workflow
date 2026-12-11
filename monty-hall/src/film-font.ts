import { useEffect, useState } from "react";
import { useDelayRender } from "remotion";
import "@fontsource-variable/noto-sans-sc";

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
