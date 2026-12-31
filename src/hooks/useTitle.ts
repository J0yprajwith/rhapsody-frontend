import { useEffect } from "react";

export const useTitle = (title: string) => {
  useEffect(() => {
    document.title = title ? `${title} | Rhapsody` : "Rhapsody: groceries and daily essentials";
  }, [title]);
};
