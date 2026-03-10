import { http } from "./http";

export type PresenceStatus = "ONLINE" | "OFFLINE";

export type PresenceResponse = {
  userId: string;
  username: string;
  status: PresenceStatus;
  lastSeen?: string;
  activityMessage?: string;
};

export const presenceApi = {
  /** Lấy presence của 1 user */
  getPresence: (userId: string): Promise<PresenceResponse> =>
    http(`/api/presence/${userId}`),

  /** Lấy presence của nhiều user */
  getBulk: (userIds: string[]): Promise<PresenceResponse[]> =>
    http("/api/presence/bulk", { method: "POST", body: { userIds } }),

  /** Cập nhật activity message cá nhân */
  updateActivity: (activityMessage: string): Promise<void> =>
    http("/api/presence/activity", { method: "PUT", body: { activityMessage } }),
};
