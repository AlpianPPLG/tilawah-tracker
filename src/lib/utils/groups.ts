import { executeQuery } from '../db';
import { Challenge, Group, LeaderboardEntry } from '../types';

export async function listGroups(userId: string): Promise<(Group & { my_role: 'OWNER'|'ADMIN'|'MEMBER' })[]> {
  return await executeQuery(
    `SELECT g.*, 
            CASE 
              WHEN g.owner_user_id = ? THEN 'OWNER'
              WHEN EXISTS(SELECT 1 FROM group_members gm WHERE gm.group_id = g.id AND gm.user_id = ? AND gm.role = 'ADMIN') THEN 'ADMIN'
              WHEN EXISTS(SELECT 1 FROM group_members gm WHERE gm.group_id = g.id AND gm.user_id = ?) THEN 'MEMBER'
              ELSE 'MEMBER'
            END AS my_role
     FROM groups g
     WHERE g.owner_user_id = ? OR g.id IN (SELECT group_id FROM group_members WHERE user_id = ?)
     ORDER BY g.created_at DESC`,
    [userId, userId, userId, userId, userId]
  ) as any;
}

export async function listMembers(groupId: string): Promise<Array<{ id: string; name: string; email: string; role: 'OWNER'|'ADMIN'|'MEMBER' }>> {
  const rows = await executeQuery(
    `SELECT 
       u.id, u.name, u.email,
       CASE WHEN g.owner_user_id = u.id THEN 'OWNER' ELSE gm.role END AS role
     FROM groups g
     LEFT JOIN group_members gm ON gm.group_id = g.id
     LEFT JOIN users u ON u.id = COALESCE(gm.user_id, g.owner_user_id)
     WHERE g.id = ?
     UNION
     SELECT u2.id, u2.name, u2.email, 'OWNER' as role
     FROM groups g2 JOIN users u2 ON u2.id = g2.owner_user_id
     WHERE g2.id = ?
     ORDER BY role DESC, name ASC`,
    [groupId, groupId]
  ) as any[];
  // De-duplicate owner row if UNION produced duplicate
  const map = new Map<string, any>();
  rows.forEach(r => { map.set(r.id, r); });
  return Array.from(map.values());
}

export async function removeMember(groupId: string, memberUserId: string): Promise<void> {
  await executeQuery('DELETE FROM group_members WHERE group_id = ? AND user_id = ?', [groupId, memberUserId]);
}

export async function createGroup(userId: string, name: string): Promise<Group> {
  await executeQuery('INSERT INTO groups (owner_user_id, name) VALUES (?, ?)', [userId, name]);
  const rows = await executeQuery('SELECT * FROM groups WHERE owner_user_id = ? ORDER BY created_at DESC LIMIT 1', [userId]) as Group[];
  const group = rows[0];
  // ensure owner is recorded in group_members as OWNER
  await executeQuery('INSERT IGNORE INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)', [group.id, userId, 'OWNER']);
  return group;
}

export async function addMember(groupId: string, userId: string): Promise<void> {
  await executeQuery('INSERT IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)', [groupId, userId]);
}

export async function addMemberWithRole(groupId: string, userId: string, role: 'OWNER'|'ADMIN'|'MEMBER' = 'MEMBER'): Promise<void> {
  await executeQuery('INSERT IGNORE INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)', [groupId, userId, role]);
}

export async function findUserIdByEmail(email: string): Promise<string | null> {
  const rows = await executeQuery('SELECT id FROM users WHERE email = ? LIMIT 1', [email]) as { id: string }[];
  return rows.length ? rows[0].id : null;
}

export async function getMyRole(groupId: string, userId: string): Promise<'OWNER'|'ADMIN'|'MEMBER'|null> {
  const rows = await executeQuery(
    `SELECT CASE WHEN g.owner_user_id = ? THEN 'OWNER' ELSE gm.role END AS role
     FROM groups g
     LEFT JOIN group_members gm ON gm.group_id = g.id AND gm.user_id = ?
     WHERE g.id = ?
     LIMIT 1`,
    [userId, userId, groupId]
  ) as any[];
  return rows.length ? (rows[0].role as any) : null;
}

export async function updateGroupName(groupId: string, name: string): Promise<void> {
  await executeQuery('UPDATE groups SET name = ? WHERE id = ?', [name, groupId]);
}

export async function deleteGroup(groupId: string): Promise<void> {
  await executeQuery('DELETE FROM groups WHERE id = ?', [groupId]);
}

export async function createChallenge(groupId: string, data: Omit<Challenge, 'id'|'created_at'>): Promise<Challenge> {
  const { name, description = null, start_date, end_date, rules = null } = data as any;
  await executeQuery('INSERT INTO challenges (group_id, name, description, start_date, end_date, rules) VALUES (?, ?, ?, ?, ?, ?)', [groupId, name, description, start_date, end_date, rules ? JSON.stringify(rules) : null]);
  const rows = await executeQuery('SELECT * FROM challenges WHERE group_id = ? ORDER BY created_at DESC LIMIT 1', [groupId]) as Challenge[];
  return rows[0];
}

export async function leaderboard(challengeId: string): Promise<LeaderboardEntry[]> {
  const rows = await executeQuery(
    `SELECT 
      u.id as user_id,
      u.name,
      COUNT(CASE WHEN dl.status = 'COMPLETED' THEN 1 END) as completed_count
    FROM challenge_participants cp
    JOIN users u ON u.id = cp.user_id
    JOIN challenges c ON c.id = cp.challenge_id
    LEFT JOIN daily_logs dl ON dl.user_id = cp.user_id AND dl.log_date BETWEEN c.start_date AND c.end_date
    WHERE cp.challenge_id = ?
    GROUP BY u.id
    ORDER BY completed_count DESC`,
    [challengeId]
  ) as any[];
  return rows as LeaderboardEntry[];
}
