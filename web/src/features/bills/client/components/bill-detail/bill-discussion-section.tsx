"use client";

import {
  Building2,
  ChevronDown,
  ChevronUp,
  List,
  MessageSquare,
  MessagesSquare,
  User,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site.config";
import { routes } from "@/lib/routes";
import type {
  BillDiscussionItem,
  BillDiscussionSpeakerRole,
} from "../../../shared/types";
import { groupDiscussionsBySession } from "../../../shared/utils/bill-stance-utils";

type ViewMode = "chat" | "timeline";

interface BillDiscussionSectionProps {
  discussionSummary: string | null;
  discussions: BillDiscussionItem[];
}

function getSpeakerBadgeLabel(role: BillDiscussionSpeakerRole): string {
  switch (role) {
    case "member":
      return "議員";
    case "executive":
      return "行政・理事者";
    case "chair":
      return "委員長・議長";
    default:
      return "発言者";
  }
}

function SpeakerLabel({ item }: { item: BillDiscussionItem }) {
  const showLink = siteConfig.features.members && item.memberSlug != null;
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      {showLink && item.memberSlug ? (
        <Link
          href={routes.memberDetail(item.memberSlug) as Route}
          className="font-bold text-primary-accent hover:underline"
        >
          {item.speakerName}
        </Link>
      ) : (
        <span className="font-bold text-mirai-text">{item.speakerName}</span>
      )}
      {item.factionName && (
        <span className="text-mirai-text-muted">（{item.factionName}）</span>
      )}
      <span className="rounded-full bg-mirai-surface-grouped px-2 py-0.5 text-[11px] text-mirai-text-secondary">
        {getSpeakerBadgeLabel(item.speakerRole)}
      </span>
    </div>
  );
}

export function BillDiscussionSection({
  discussionSummary,
  discussions,
}: BillDiscussionSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("chat");

  const sessionGroups = useMemo(
    () => groupDiscussionsBySession(discussions),
    [discussions]
  );

  const hasSummary =
    discussionSummary != null && discussionSummary.trim().length > 0;
  const hasDiscussions = discussions.length > 0;

  if (!hasSummary && !hasDiscussions) {
    return null;
  }

  return (
    <section aria-labelledby="bill-discussion-heading">
      <h2
        id="bill-discussion-heading"
        className="text-[22px] font-bold mb-4 inline-flex items-center gap-2 text-mirai-text"
      >
        <MessagesSquare
          className="size-5 text-primary-accent shrink-0"
          aria-hidden
        />
        議会での主な議論・質疑
      </h2>

      <div className="rounded-2xl border border-mirai-border bg-white p-5 sm:p-6 flex flex-col gap-4">
        {hasSummary && (
          <div className="rounded-xl bg-mirai-surface px-4 py-3.5">
            <p className="text-xs font-bold text-primary-accent mb-1.5">
              議論の要約
            </p>
            <p className="text-sm leading-relaxed text-mirai-text whitespace-pre-wrap">
              {discussionSummary}
            </p>
          </div>
        )}

        {hasDiscussions && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-expanded={isOpen}
                onClick={() => setIsOpen((prev) => !prev)}
                className="gap-1.5"
              >
                {isOpen ? (
                  <ChevronUp className="size-4" aria-hidden />
                ) : (
                  <ChevronDown className="size-4" aria-hidden />
                )}
                {isOpen
                  ? "質疑・議論のやり取りを閉じる"
                  : `質疑・議論のやり取りを読む（${discussions.length}件）`}
              </Button>

              {isOpen && (
                <div
                  className="inline-flex items-center gap-1"
                  role="group"
                  aria-label="議論の表示形式"
                >
                  <Button
                    type="button"
                    size="sm"
                    variant={viewMode === "chat" ? "default" : "outline"}
                    aria-pressed={viewMode === "chat"}
                    onClick={() => setViewMode("chat")}
                    className="gap-1"
                  >
                    <MessageSquare className="size-3.5" aria-hidden />
                    チャット形式
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={viewMode === "timeline" ? "default" : "outline"}
                    aria-pressed={viewMode === "timeline"}
                    onClick={() => setViewMode("timeline")}
                    className="gap-1"
                  >
                    <List className="size-3.5" aria-hidden />
                    タイムライン形式
                  </Button>
                </div>
              )}
            </div>

            {isOpen && (
              <div className="flex flex-col gap-6 pt-2 border-t border-archive-divider">
                {sessionGroups.map((group) => (
                  <div key={group.sessionLabel} className="flex flex-col gap-3">
                    <h3 className="text-xs font-bold text-mirai-text-secondary bg-mirai-surface-grouped rounded-full px-3 py-1 w-fit">
                      {group.sessionLabel}
                    </h3>

                    {viewMode === "chat" ? (
                      <div className="flex flex-col gap-3">
                        {group.items.map((item) => {
                          const isExecutive = item.speakerRole === "executive";
                          return (
                            <div
                              key={item.id}
                              className={`flex gap-2.5 ${
                                isExecutive ? "flex-row-reverse" : "flex-row"
                              }`}
                            >
                              <div
                                className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                                  isExecutive
                                    ? "bg-mirai-surface-grouped text-mirai-text-secondary"
                                    : "bg-mirai-gradient-start text-primary-accent"
                                }`}
                              >
                                {isExecutive ? (
                                  <Building2 className="size-4" aria-hidden />
                                ) : (
                                  <User className="size-4" aria-hidden />
                                )}
                              </div>
                              <div
                                className={`flex flex-col gap-1 max-w-[85%] ${
                                  isExecutive ? "items-end" : "items-start"
                                }`}
                              >
                                <SpeakerLabel item={item} />
                                <div
                                  className={`rounded-2xl px-4 py-3 text-sm leading-relaxed text-mirai-text whitespace-pre-wrap ${
                                    isExecutive
                                      ? "bg-mirai-surface-grouped rounded-tr-sm"
                                      : "bg-mirai-surface border border-mirai-border rounded-tl-sm"
                                  }`}
                                >
                                  {item.content}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <ol className="relative border-l-2 border-mirai-border pl-5 flex flex-col gap-4 ml-2">
                        {group.items.map((item) => (
                          <li key={item.id} className="relative">
                            <span
                              className="absolute -left-[25px] top-1.5 size-2.5 rounded-full bg-primary-accent"
                              aria-hidden
                            />
                            <div className="flex flex-col gap-1.5">
                              <SpeakerLabel item={item} />
                              <p className="text-sm leading-relaxed text-mirai-text whitespace-pre-wrap">
                                {item.content}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
