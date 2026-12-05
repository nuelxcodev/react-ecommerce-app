import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";

const KEY = "user";

/** Returns the signed-in user ({ id, email, username, role, token }) or null. Expired / legacy sessions are discarded. */
export function readSession() {
  try {
    const raw = Cookies.get(KEY);
    if (!raw) return null;
    const user = JSON.parse(raw);
    if (!user?.token) return null; // sessions created before v2 had no token – ask the user to sign in again
    const { exp } = jwtDecode(user.token);
    if (exp && exp * 1000 < Date.now()) {
      Cookies.remove(KEY);
      return null;
    }
    return user;
  } catch {
    return null;
  }
}

export function writeSession(user) {
  Cookies.set(KEY, JSON.stringify(user), {
    expires: 7,
    sameSite: "strict",
    secure: window.location.protocol === "https:",
  });
}

export const clearSession = () => Cookies.remove(KEY);
export const getToken = () => readSession()?.token;
