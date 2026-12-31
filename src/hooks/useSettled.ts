import { useEffect, useState } from "react";

/** Follows a value, but only once it has stopped changing for `delay` ms. */
export const useSettled = <T,>(value: T, delay: number) => {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
};
