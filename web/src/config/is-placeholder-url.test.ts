import { describe, expect, it } from "vitest";
import { getValidReportUrl, isPlaceholderUrl } from "./is-placeholder-url";

describe("isPlaceholderUrl", () => {
  it("空文字列を未設定として扱う", () => {
    expect(isPlaceholderUrl("")).toBe(true);
  });

  it("空白のみの文字列を未設定として扱う", () => {
    expect(isPlaceholderUrl("   ")).toBe(true);
  });

  it("テンプレートのリポジトリURLをプレースホルダと判定する", () => {
    expect(
      isPlaceholderUrl("https://github.com/YOUR_ACCOUNT/YOUR_REPOSITORY")
    ).toBe(true);
  });

  it("プレースホルダの大文字小文字を区別しない", () => {
    expect(isPlaceholderUrl("https://github.com/your_account/my-fork")).toBe(
      true
    );
  });

  it("example.com をプレースホルダと判定する", () => {
    expect(isPlaceholderUrl("https://example.com/contact")).toBe(true);
  });

  it("example.lg.jp をプレースホルダと判定する", () => {
    expect(isPlaceholderUrl("https://www.example.lg.jp/gikai/giketsu/")).toBe(
      true
    );
  });

  it("前後に空白があってもプレースホルダを検出する", () => {
    expect(
      isPlaceholderUrl("  https://github.com/YOUR_ACCOUNT/YOUR_REPOSITORY  ")
    ).toBe(true);
  });

  it("設定済みのリポジトリURLはプレースホルダではない", () => {
    expect(
      isPlaceholderUrl("https://github.com/bakumon1107/mirai-gikai-newcity")
    ).toBe(false);
  });

  it("設定済みの自治体サイトURLはプレースホルダではない", () => {
    expect(isPlaceholderUrl("https://www.city.osaka.lg.jp/shikai/")).toBe(
      false
    );
  });

  it("プレースホルダに似ていない任意のURLはプレースホルダではない", () => {
    expect(isPlaceholderUrl("https://x.com/some_account")).toBe(false);
  });
});

describe("getValidReportUrl", () => {
  it("未設定・空白・プレースホルダは null を返す", () => {
    expect(getValidReportUrl("")).toBeNull();
    expect(getValidReportUrl("   ")).toBeNull();
    expect(getValidReportUrl("https://example.com/report")).toBeNull();
    expect(
      getValidReportUrl(
        "https://github.com/YOUR_ACCOUNT/YOUR_REPOSITORY/issues"
      )
    ).toBeNull();
  });

  it("本家（team-mirai）の報告フォームやドメインはポート指定やエンコード表記も含めて null を返す", () => {
    expect(getValidReportUrl("https://forms.gle/wJXXMt6cv2ZdiCgg6")).toBeNull();
    expect(
      getValidReportUrl("https://forms.gle:443/wJXXMt6cv2ZdiCgg6/")
    ).toBeNull();
    expect(getValidReportUrl("https://team-mir.ai/contact")).toBeNull();
    expect(getValidReportUrl("https://gikai.team-mir.ai/report")).toBeNull();
    expect(getValidReportUrl("https://%74eam-mir.ai/contact")).toBeNull();
  });

  it("クエリ文字列に本家ドメインを含む自前の報告先は有効な URL として返す", () => {
    const issueUrl =
      "https://github.com/city-gikai/local-gikai/issues/new?body=team-mir.ai";
    expect(getValidReportUrl(issueUrl)).toBe(issueUrl);
  });

  it("http/https 以外の危険なスキームや不正な文字列は null を返す", () => {
    expect(getValidReportUrl("javascript:alert(1)")).toBeNull();
    expect(getValidReportUrl("not-a-url")).toBeNull();
  });

  it("自前の報告フォームや GitHub Issues URL は有効な URL として返す", () => {
    expect(getValidReportUrl("  https://forms.gle/myLocalForm123  ")).toBe(
      "https://forms.gle/myLocalForm123"
    );
    expect(
      getValidReportUrl(
        "https://github.com/bakumon1107/mirai-gikai-city/issues"
      )
    ).toBe("https://github.com/bakumon1107/mirai-gikai-city/issues");
  });
});
