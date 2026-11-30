import { Pixel } from "./Pixel";

/** Signature in the middle of the footer; the heart beats while hovered. */
export function MadeWith() {
  return (
    <span className="made-with">
      Made with <Pixel glyph="heart" className="made-with__heart" />
      <span className="sr-only">love</span> by Lucas
    </span>
  );
}
