/** The API's own message when there is one, and plain words when there is not. */
export const errorMessage = (error: unknown): string => {
  if (typeof error === "object" && error !== null) {
    const { status, data, message } = error as {
      status?: unknown;
      data?: { message?: unknown };
      message?: unknown;
    };
    if (typeof data?.message === "string") return data.message;
    if (status === "FETCH_ERROR" || status === "TIMEOUT_ERROR")
      return "We could not reach the store. Check your connection and try again.";
    if (typeof message === "string" && message) return message;
  }
  return "Something went wrong. Please try again.";
};

export const errorStatus = (error: unknown) => (error as { status?: unknown } | undefined)?.status;
