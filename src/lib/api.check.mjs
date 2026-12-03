import assert from "node:assert/strict";
import {
  USE_BACKEND,
  authApi,
  clearAuthToken,
  getAuthToken,
  getOfflineDemoUsers,
  isNetworkError,
  readLocal,
  saveOfflineDemoUser,
  setAuthToken,
  writeLocal,
} from "./api.ts";

const store = new Map();
globalThis.window = globalThis;
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

assert.equal(USE_BACKEND, false);
assert.equal(isNetworkError(new TypeError("Failed to fetch")), true);
assert.equal(isNetworkError(new Error("Invalid email or password")), false);

await assert.rejects(
  () => authApi.login({ email: "a@b.com", password: "123" }),
  (err) => isNetworkError(err)
);

writeLocal("check_key", { ok: true });
assert.deepEqual(readLocal("check_key", { ok: false }), { ok: true });
assert.deepEqual(readLocal("missing_key", [1]), [1]);

saveOfflineDemoUser({
  name: "Alice",
  email: "Alice@ABCTech.edu ",
  password: "Password@1",
  role: "STUDENT",
});
saveOfflineDemoUser({
  name: "Alice Updated",
  email: "alice@abctech.edu",
  password: "Password@2",
  role: "STUDENT",
});

const users = getOfflineDemoUsers();
assert.equal(users.length, 1);
assert.equal(users[0].email, "alice@abctech.edu");
assert.equal(users[0].password, "Password@2");

setAuthToken("token-123");
localStorage.setItem("edusphere_user", "{}");
assert.equal(getAuthToken(), "token-123");
clearAuthToken();
assert.equal(getAuthToken(), null);
assert.equal(localStorage.getItem("edusphere_user"), null);

console.log("api.check.mjs passed");
