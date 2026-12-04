import { describe, expect, it } from "vitest";
import type { BillDiscussionItem, MemberStance } from "../types";
import {
  classifyStanceBucket,
  groupDiscussionsBySession,
  groupMemberStancesByBucket,
  normalizeSpeakerRole,
  resolveBillStanceGranularity,
} from "./bill-stance-utils";

describe("resolveBillStanceGranularity", () => {
  it("resolves faction when showFactionStances is true and granularity is faction", () => {
    expect(
      resolveBillStanceGranularity({
        showFactionStances: true,
        stanceGranularity: "faction",
      })
    ).toBe("faction");
  });

  it("falls back to none for legacy showFactionStances=false when granularity is faction", () => {
    expect(
      resolveBillStanceGranularity({
        showFactionStances: false,
        stanceGranularity: "faction",
      })
    ).toBe("none");
  });

  it("respects explicit member or none granularity regardless of legacy flag", () => {
    expect(
      resolveBillStanceGranularity({
        showFactionStances: false,
        stanceGranularity: "member",
      })
    ).toBe("member");
    expect(
      resolveBillStanceGranularity({
        showFactionStances: true,
        stanceGranularity: "none",
      })
    ).toBe("none");
  });
});

describe("groupMemberStancesByBucket", () => {
  const sample: MemberStance[] = [
    {
      id: "1",
      stance: "for",
      comment: null,
      member: {
        id: "m1",
        slug: "yamada",
        name: "山田 太郎",
        factionName: "市民クラブ",
        district: "中央区",
      },
    },
    {
      id: "2",
      stance: "conditional_for",
      comment: "条件付き",
      member: {
        id: "m2",
        slug: "sato",
        name: "佐藤 花子",
        factionName: "未来の会",
        district: "東区",
      },
    },
    {
      id: "3",
      stance: "against",
      comment: "財源懸念",
      member: {
        id: "m3",
        slug: "suzuki",
        name: "鈴木 一郎",
        factionName: null,
        district: "西区",
      },
    },
  ];

  it("groups stances into non-empty buckets in for/against/other order", () => {
    const groups = groupMemberStancesByBucket(sample);
    expect(groups.map((g) => g.key)).toEqual(["for", "against"]);
    expect(groups[0]?.items).toHaveLength(2);
    expect(groups[1]?.items).toHaveLength(1);
  });

  it("classifies neutral/considering into other", () => {
    expect(classifyStanceBucket("neutral")).toBe("other");
    expect(classifyStanceBucket("considering")).toBe("other");
  });
});

describe("groupDiscussionsBySession", () => {
  const items: BillDiscussionItem[] = [
    {
      id: "d2",
      sessionLabel: "総務委員会",
      meetingDate: "2026-03-12",
      speakerName: "部長",
      speakerRole: "executive",
      factionName: null,
      memberSlug: null,
      content: "答弁",
      sortOrder: 2,
    },
    {
      id: "d1",
      sessionLabel: "総務委員会",
      meetingDate: null,
      speakerName: "山田 太郎",
      speakerRole: "member",
      factionName: "市民クラブ",
      memberSlug: "yamada",
      content: "質問",
      sortOrder: 1,
    },
    {
      id: "d3",
      sessionLabel: "本会議",
      meetingDate: "2026-03-20",
      speakerName: "佐藤 花子",
      speakerRole: "member",
      factionName: "未来の会",
      memberSlug: "sato",
      content: "討論",
      sortOrder: 3,
    },
  ];

  it("sorts by sortOrder and groups by sessionLabel", () => {
    const groups = groupDiscussionsBySession(items);
    expect(groups).toHaveLength(2);
    expect(groups[0]?.sessionLabel).toBe("総務委員会");
    expect(groups[0]?.meetingDate).toBe("2026-03-12");
    expect(groups[0]?.items.map((i) => i.id)).toEqual(["d1", "d2"]);
    expect(groups[1]?.sessionLabel).toBe("本会議");
  });

  it("normalizes unknown speaker roles to other", () => {
    expect(normalizeSpeakerRole("member")).toBe("member");
    expect(normalizeSpeakerRole("unknown_role")).toBe("other");
  });
});
