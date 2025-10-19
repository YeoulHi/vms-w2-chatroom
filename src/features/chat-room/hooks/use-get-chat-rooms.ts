'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/remote/api-client';
import type { ChatRoomListResponse } from '@/features/chat-room/lib/dto';

/**
 * 채팅방 목록 조회 API 호출
 */
const getChatRoomsApi = async (): Promise<ChatRoomListResponse> => {
  const { data } = await apiClient.get<ChatRoomListResponse>(
    '/api/chatrooms',
  );
  return data;
};

/**
 * 채팅방 목록 조회 훅
 * React Query를 사용하여 서버 상태 관리
 */
export const useGetChatRooms = () => {
  return useQuery({
    queryKey: ['chat-rooms', 'list'],
    queryFn: getChatRoomsApi,
    staleTime: 30000, // 30초
    gcTime: 300000, // 5분
  });
};
