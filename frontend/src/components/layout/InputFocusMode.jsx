import { useEffect } from "react";

export default function InputFocusMode() {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.dataset.inputMode;
    const pointer = () => { root.dataset.inputMode = "pointer"; };
    const keyboard = (event) => { if (event.key === "Tab") root.dataset.inputMode = "keyboard"; };
    document.addEventListener("pointerdown", pointer, true);
    document.addEventListener("keydown", keyboard, true);
    return () => {
      document.removeEventListener("pointerdown", pointer, true);
      document.removeEventListener("keydown", keyboard, true);
      if (previous === undefined) delete root.dataset.inputMode;
      else root.dataset.inputMode = previous;
    };
  }, []);
  return null;
}
