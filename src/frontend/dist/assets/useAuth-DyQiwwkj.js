import { a5 as useInternetIdentity } from "./index-BCxknQoB.js";
function useAuth() {
  var _a;
  const { identity, loginStatus, login, clear } = useInternetIdentity();
  const isAuthenticated = loginStatus === "success" && identity !== void 0;
  const isLoading = loginStatus === "logging-in";
  const principal = ((_a = identity == null ? void 0 : identity.getPrincipal()) == null ? void 0 : _a.toText()) ?? null;
  return {
    isAuthenticated,
    isLoading,
    principal,
    login,
    logout: clear,
    identity,
    loginStatus
  };
}
export {
  useAuth as u
};
