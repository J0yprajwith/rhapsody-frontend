import toast from "react-hot-toast";
import { signOutOfGoogle } from "./auth";
import { errorMessage, errorStatus } from "./errors";
import { api } from "../redux/api";
import { forgetCart } from "../redux/cart";
import { store } from "../redux/store";
import { checking, signedIn, signedOut, signInFailed } from "../redux/user";

type Profile = { gender?: string; dob?: string };

// Filled in on the login page just before Google opens, and sent once.
let profile: Profile = {};
export const rememberProfile = (next: Profile) => {
  profile = next;
};

/** Google knows who this is. Fetch their store account, or create it. */
export const connect = async () => {
  store.dispatch(checking());
  try {
    const { user } = await store.dispatch(api.endpoints.signIn.initiate(profile)).unwrap();
    profile = {};
    store.dispatch(signedIn(user));
  } catch (error) {
    // The store refused this account, so do not leave a half signed-in state.
    if (typeof errorStatus(error) === "number" && Number(errorStatus(error)) < 500) {
      await signOutOfGoogle().catch(() => {});
      store.dispatch(signedOut());
      toast.error(errorMessage(error), { id: "sign-in" });
    } else store.dispatch(signInFailed());
  }
};

export const logOut = async () => {
  await signOutOfGoogle();
  store.dispatch(signedOut());
  store.dispatch(forgetCart());
  // Drop orders and admin pages that were loaded for this person.
  store.dispatch(api.util.resetApiState());
};
