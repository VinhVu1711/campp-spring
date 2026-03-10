import { http } from "./http";

export type DmResponse = {
  id: string;
  senderId: string;
  senderUsername: string;
  receiverId: string;
  content: string;
  deleted: boolean;
  createdAt: string;
  editedAt?: string;
};

export type DmPageResponse = {
  items: DmResponse[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
};

export const dmApi = {
  /** Lấy lịch sử DM với user khác */
  getHistory: (otherId: string, page = 0, size = 30): Promise<DmPageResponse> =>
    http(`/api/dm/${otherId}/history?page=${page}&size=${size}`),
};
