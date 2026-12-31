// No 0/O or 1/I, which are easy to mix up when read out or typed.
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const randomCode = (length = 8) =>
  Array.from(
    crypto.getRandomValues(new Uint8Array(length)),
    (byte) => LETTERS[byte % LETTERS.length]
  ).join("");
