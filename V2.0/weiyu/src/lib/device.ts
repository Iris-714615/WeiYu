let owner: string | null = null;
export function setOwner(id: string | null) {
  if (typeof window !== "undefined") owner = id;
}
export function deviceKey(key: string) {
  return owner ? "weiyu:" + encodeURIComponent(owner) + ":" + key : key;
}
export const device = {
  getItem: (key: string) => localStorage.getItem(deviceKey(key)),
  setItem: (key: string, value: string) => localStorage.setItem(deviceKey(key), value),
  removeItem: (key: string) => localStorage.removeItem(deviceKey(key)),
};
