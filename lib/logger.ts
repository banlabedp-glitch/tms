import { db } from "./db";

type LogActionParams = {
  taskId: number;
  actionType: string;
  userId?: number | null;
  text: string;
  metadataJson?: any;
  visibilityType?: 'Public' | 'Restricted';
  visibleToUserIds?: number[];
};

export async function logAction({
  taskId,
  actionType,
  userId = null,
  text,
  metadataJson = {},
  visibilityType = 'Public',
  visibleToUserIds = []
}: LogActionParams) {

  

const usersList = Array.isArray(visibleToUserIds) ? visibleToUserIds : [];

if (visibilityType === 'Restricted') {
  visibleToUserIds = Array.from(
    new Set([
      ...usersList,
      ...(userId ? [userId] : [])
    ])
  );
}



  const [result]: any = await db.query(
    `INSERT INTO taskactions
    (
      TaskId,
      ActionType,
      ActionByUserId,
      ActionText,
      ActionDate,
      ActionTime,
      MetadataJson,
      VisibilityType,
      VisibleToUserIds
    )
    VALUES (?, ?, ?, ?, CURDATE(), CURTIME(), ?, ?, ?)`,
    [
      taskId,
      actionType,
      userId,
      text,
      JSON.stringify(metadataJson),
      visibilityType,
      visibilityType === 'Restricted'
        ? JSON.stringify(visibleToUserIds)
        : null
    ]
  );

  return result.insertId;
}
