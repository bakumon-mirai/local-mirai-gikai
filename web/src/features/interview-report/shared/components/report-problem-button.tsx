import Image from "next/image";
import { EXTERNAL_LINKS } from "@/config/external-links";
import { getValidReportUrl } from "@/config/is-placeholder-url";

export function ReportProblemButton() {
  // 報告フォームが未設定・プレースホルダ・本家URLの場合は表示しない
  const reportUrl = getValidReportUrl(EXTERNAL_LINKS.REPORT);
  if (!reportUrl) {
    return null;
  }

  return (
    <a
      href={reportUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-1.5 py-2 text-base font-bold"
    >
      <Image
        src="/icons/report-error.svg"
        alt="報告アイコン"
        width={20}
        height={20}
        className="shrink-0"
      />
      問題を報告する
    </a>
  );
}
