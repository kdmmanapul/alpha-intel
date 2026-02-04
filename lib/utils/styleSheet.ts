import type { CSSProperties } from "react";

type StyleDefinition = Record<string, CSSProperties>;

export const StyleSheet = {
  create<T extends StyleDefinition>(styles: T): T {
    return styles;
  },
};
