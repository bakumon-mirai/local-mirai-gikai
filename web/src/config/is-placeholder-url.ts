/**
 * 設定値の URL が「未設定、またはテンプレートのプレースホルダのまま」かを判定する。
 *
 * fork 時に書き換えられていない URL をそのままリンクとして描画すると、
 * 一見設定済みに見えて 404 する「死んだリンク」になる。
 * とくに AGPL-3.0 第13条で提示が必要なソースコード URL では、
 * リンクが存在すること自体が要件を満たした証拠に見えてしまうため、
 * 表示する前にこの関数で弾く。
 *
 * 判定に使う文字列は RFC 2606 の予約ドメインと、本リポジトリのテンプレートが
 * 既定値として置いているプレースホルダ。
 */
const PLACEHOLDER_MARKERS = [
  "your_account",
  "your_repository",
  "example.com",
  "example.lg.jp",
] as const;

const UPSTREAM_REPORT_FORM_HOST = "forms.gle";
const UPSTREAM_REPORT_FORM_PATH = "/wjxxmt6cv2zdicgg6";
const UPSTREAM_DOMAIN = "team-mir.ai";

function isUpstreamReportUrl(parsed: URL): boolean {
  const host = parsed.hostname.toLowerCase();
  if (host === UPSTREAM_DOMAIN || host.endsWith(`.${UPSTREAM_DOMAIN}`)) {
    return true;
  }
  if (host === UPSTREAM_REPORT_FORM_HOST) {
    const normalizedPath = parsed.pathname.toLowerCase().replace(/\/+$/, "");
    return normalizedPath === UPSTREAM_REPORT_FORM_PATH;
  }
  return false;
}

export function isPlaceholderUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed === "") {
    return true;
  }
  const lowered = trimmed.toLowerCase();
  return PLACEHOLDER_MARKERS.some((marker) => lowered.includes(marker));
}

/**
 * 問題報告リンク（`siteConfig.externalLinks.report`）が表示可能な自前 URL かを検証し、
 * 有効な場合のみトリム済み URL を返す。
 *
 * 未設定・プレースホルダ・本家フォーム流用・不正スキーム（javascript: 等）はすべて
 * `null` を返し、UI 側で報告ボタン自体を非表示にする。
 */
export function getValidReportUrl(url: string): string | null {
  const trimmed = url.trim();
  if (isPlaceholderUrl(trimmed)) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (isUpstreamReportUrl(parsed)) {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}
