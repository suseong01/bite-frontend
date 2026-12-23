import { api } from '@/shared/api'
import type { PageResponse } from '@/shared/types'

import type { FollowMember } from '../types/follow'

// API-FOLLOW-001 팔로우. 이미 팔로우 중이어도 성공한다
export function followMember(memberId: number): Promise<null> {
  return api.put<null>(`/api/me/followings/${memberId}`)
}

// API-FOLLOW-002 언팔로우. 팔로우 중이 아니어도 성공한다
export function unfollowMember(memberId: number): Promise<null> {
  return api.delete<null>(`/api/me/followings/${memberId}`)
}

// API-FOLLOW-003 팔로워 목록
export function fetchFollowers(memberId: number, page: number, size: number): Promise<PageResponse<FollowMember>> {
  return api.get<PageResponse<FollowMember>>(`/api/members/${memberId}/followers`, { params: { page, size } })
}

// API-FOLLOW-004 팔로잉 목록
export function fetchFollowings(memberId: number, page: number, size: number): Promise<PageResponse<FollowMember>> {
  return api.get<PageResponse<FollowMember>>(`/api/members/${memberId}/followings`, { params: { page, size } })
}

// API-FOLLOW-005 닉네임으로 전체 회원 검색. nickname은 앞뒤 공백을 뺀 1~30자
export function searchMembers(nickname: string, page: number, size: number): Promise<PageResponse<FollowMember>> {
  return api.get<PageResponse<FollowMember>>('/api/members', { params: { nickname, page, size } })
}
