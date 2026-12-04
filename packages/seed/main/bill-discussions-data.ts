import type { Database } from "@mirai-gikai/supabase";

type BillDiscussionInsert =
  Database["public"]["Tables"]["bill_discussions"]["Insert"];
type BillMemberStanceInsert =
  Database["public"]["Tables"]["bill_member_stances"]["Insert"];

export const SAMPLE_BILL_DISCUSSION_SUMMARY =
  "委員会審査では、対象世帯への周知方法と申請手続きの簡素化、および次年度以降の財源確保の見通しが主な論点となりました。市側はオンライン申請の導入と窓口サポートの拡充を説明し、採決の結果、賛成多数で可決されました。";

export function createSampleBillDiscussions(
  billId: string,
  memberIds: string[]
): BillDiscussionInsert[] {
  return [
    {
      bill_id: billId,
      session_label: "総務常任委員会（2026年3月12日）",
      meeting_date: "2026-03-12",
      speaker_name: "山田 太郎",
      speaker_role: "member",
      faction_name: "市民クラブ",
      member_id: memberIds[0] ?? null,
      content:
        "制度の対象となる市民が申請漏れを起こさないよう、オンライン手続きだけでなく窓口や郵送でのサポート体制をどう整える予定でしょうか。",
      sort_order: 1,
    },
    {
      bill_id: billId,
      session_label: "総務常任委員会（2026年3月12日）",
      meeting_date: "2026-03-12",
      speaker_name: "政策推進部長",
      speaker_role: "executive",
      faction_name: null,
      member_id: null,
      content:
        "対象世帯には個別に案内通知を送付するとともに、各区役所・支所に相談窓口を設置します。スマートフォンからの申請も3分程度で完了する設計としています。",
      sort_order: 2,
    },
    {
      bill_id: billId,
      session_label: "総務常任委員会（2026年3月12日）",
      meeting_date: "2026-03-12",
      speaker_name: "佐藤 花子",
      speaker_role: "member",
      faction_name: "未来の会",
      member_id: memberIds[1] ?? null,
      content:
        "初年度だけでなく中長期的な財政負担の見通しを市民にわかりやすく公開したうえで、効果検証の指標も明示してほしいと考えます。",
      sort_order: 3,
    },
  ];
}

export function createSampleBillMemberStances(
  billId: string,
  memberIds: string[]
): BillMemberStanceInsert[] {
  const stances: BillMemberStanceInsert[] = [];
  if (memberIds[0]) {
    stances.push({
      bill_id: billId,
      member_id: memberIds[0],
      stance: "for",
      comment: "市民生活の支援につながる施策として賛成しました。",
    });
  }
  if (memberIds[1]) {
    stances.push({
      bill_id: billId,
      member_id: memberIds[1],
      stance: "conditional_for",
      comment: "次年度以降の効果検証と財政見通しの公開を前提に賛成しました。",
    });
  }
  if (memberIds[2]) {
    stances.push({
      bill_id: billId,
      member_id: memberIds[2],
      stance: "against",
      comment: "恒久財源の裏付けが不十分であるため反対しました。",
    });
  }
  return stances;
}
