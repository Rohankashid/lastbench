export interface MilestoneConfig {
  enabled: boolean;
  userCount: number;
  endDate: string;
}

export const milestoneConfig: MilestoneConfig = {
  enabled: true,
  userCount: 100,
  endDate: '2026-12-12T23:59:59+05:30',
};

export function isMilestoneActive(now: Date = new Date()): boolean {
  if (!milestoneConfig.enabled) return false;

  const endMs = Date.parse(milestoneConfig.endDate);
  if (Number.isNaN(endMs)) return false;

  return now.getTime() <= endMs;
}
