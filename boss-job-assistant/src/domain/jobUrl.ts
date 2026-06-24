const allowedBossHosts = new Set(["zhipin.com", "www.zhipin.com"]);

export function toSafeBossJobUrl(value: string): string {
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();

    if (url.protocol !== "https:") {
      return "";
    }

    if (allowedBossHosts.has(hostname) || hostname.endsWith(".zhipin.com")) {
      return url.toString();
    }
  } catch {
    return "";
  }

  return "";
}

export function resolveSafeBossJobUrl(value: string, baseUrl: string): string {
  try {
    return toSafeBossJobUrl(new URL(value, baseUrl).toString());
  } catch {
    return "";
  }
}
