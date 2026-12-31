import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../lib/types";

type UserState =
  | { status: "checking"; user: null }
  | { status: "out"; user: null }
  | { status: "in"; user: User }
  // Google says someone is signed in, but the store could not be reached.
  | { status: "failed"; user: null };

const user = createSlice({
  name: "user",
  initialState: { status: "checking", user: null } as UserState,
  reducers: {
    checking: (): UserState => ({ status: "checking", user: null }),
    signedIn: (_state, { payload }: PayloadAction<User>): UserState => ({
      status: "in",
      user: payload,
    }),
    signedOut: (): UserState => ({ status: "out", user: null }),
    signInFailed: (): UserState => ({ status: "failed", user: null }),
  },
});

export const userReducer = user.reducer;
export const { checking, signedIn, signedOut, signInFailed } = user.actions;
