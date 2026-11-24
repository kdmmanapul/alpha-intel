// Automated quest verification.
//
// A quest with proof_mode = 'auto_check' is verified programmatically instead
// of by an admin. The rules are deterministic and never make outbound network
// calls (no SSRF, no flaky social-site fetches) — they inspect only the proof
// the member submits.

export interface AutoCheckConfig {
  /** Allowed URL hosts, e.g. ["x.com", "twitter.com"]. www. is ignored. */
  hosts?: string[];
  /** Required case-insensitive substring in the proof (URL or text). */
  contains?: string;
  /** Accepted exact answers (case-insensitive, trimmed) for text proofs. */
  answers?: string[];
}

export interface AutoCheckResult {
  passed: boolean;
  reason?: string;
}

function normalizeHost(host: string): string {
  return host.trim().toLowerCase().replace(/^www\./, "");
}

function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Evaluate a submission against a quest's auto-check rules.
 * Every configured rule must pass. With no rules configured it passes (the
 * caller is responsible for requiring at least one rule at authoring time).
 */
export function evaluateAutoCheck(
  config: AutoCheckConfig | null | undefined,
  proof: string | null | undefined,
  _proofType: "text" | "url" | null | undefined,
): AutoCheckResult {
  const value = (proof ?? "").trim();
  if (!value) {
    return { passed: false, reason: "Proof is required." };
  }

  const rules = config ?? {};
  const hosts = (rules.hosts ?? []).map(normalizeHost).filter(Boolean);
  const contains = rules.contains?.trim() ?? "";
  const answers = (rules.answers ?? []).map(normalizeAnswer).filter(Boolean);

  // Host allowlist (only meaningful for URL proofs)
  if (hosts.length > 0) {
    let host: string;
    try {
      const url = new URL(value);
      if (!["http:", "https:"].includes(url.protocol)) {
        return { passed: false, reason: "Enter a valid http(s) link." };
      }
      host = normalizeHost(url.hostname);
    } catch {
      return { passed: false, reason: "Enter a valid link." };
    }
    const allowed = hosts.some((h) => host === h || host.endsWith(`.${h}`));
    if (!allowed) {
      return {
        passed: false,
        reason: `Link must be from: ${hosts.join(", ")}.`,
      };
    }
  }

  // Required substring
  if (contains) {
    if (!value.toLowerCase().includes(contains.toLowerCase())) {
      return { passed: false, reason: `Your proof must include "${contains}".` };
    }
  }

  // Exact answer match
  if (answers.length > 0) {
    if (!answers.includes(normalizeAnswer(value))) {
      return { passed: false, reason: "That answer is not correct." };
    }
  }

  return { passed: true };
}

/** True when a config has at least one usable rule (authoring-time guard). */
export function hasAutoCheckRule(config: AutoCheckConfig | null | undefined): boolean {
  const rules = config ?? {};
  return (
    (rules.hosts?.filter((h) => h.trim()).length ?? 0) > 0 ||
    Boolean(rules.contains?.trim()) ||
    (rules.answers?.filter((a) => a.trim()).length ?? 0) > 0
  );
}
