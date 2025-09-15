import { executeQuery } from '../db';
import { Challenge, Group, LeaderboardEntry } from '../types';

export async function listGroups(userId: string): Promise<Group[]> {
  return await executeQuery('SELECT * FROM groups WHERE owner_user_id = ? OR id IN (SELECT group_id FROM group_members WHERE user_id = ?)', [userId, userId]) as Group[];
}

export async function createGroup(userId: string, name: string): Promise<Group> {
  await executeQuery('INSERT INTO groups (owner_user_id, name) VALUES (?, ?)', [userId, name]);
  const rows = await executeQuery('SELECT * FROM groups WHERE owner_user_id = ? ORDER BY created_at DESC LIMIT 1', [userId]) as Group[];
  return rows[0];
}

export async function addMember(groupId: string, userId: string): Promise<void> {
  await executeQuery('INSERT IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)', [groupId, userId]);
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
