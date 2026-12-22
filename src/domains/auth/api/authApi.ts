import { api, UPLOAD_TIMEOUT_MS } from '@/shared/api'

import type { LoginRequest, Me, SignupRequest, SignupResponse, TokenResponse } from '../types/auth'

// API-AUTH-001 자체 회원가입
export function signup(body: SignupRequest): Promise<SignupResponse> {
  return api.post<SignupResponse>('/api/members', body)
}

// API-AUTH-002 이메일 중복 확인
export async function checkEmail(email: string): Promise<boolean> {
  const data = await api.get<{ available: boolean }>('/api/members/check-email', { params: { email } })
  return data.available
}

// API-AUTH-004 로그인
export function login(body: LoginRequest): Promise<TokenResponse> {
  return api.post<TokenResponse>('/api/auth/login', body)
}

// API-AUTH-007 구글 로그인 화면으로 이동 (axios로 부르지 않는다)
export function startGoogleLogin(): void {
  window.location.href = '/oauth2/authorization/google'
}

// API-AUTH-003 닉네임 중복 확인
export async function checkNickname(nickname: string): Promise<boolean> {
  const data = await api.get<{ available: boolean }>('/api/members/check-nickname', { params: { nickname } })
  return data.available
}

// API-AUTH-005 Refresh 쿠키로 Access Token 재발급
export function refreshToken(): Promise<TokenResponse> {
  return api.post<TokenResponse>('/api/auth/refresh')
}

// API-AUTH-006 로그아웃
export function logout(): Promise<null> {
  return api.post<null>('/api/auth/logout')
}

// API-AUTH-009 내 정보
export function fetchMe(): Promise<Me> {
  return api.get<Me>('/api/me')
}

// API-AUTH-010 닉네임 변경
export function updateNickname(nickname: string): Promise<{ memberId: number; nickname: string }> {
  return api.patch<{ memberId: number; nickname: string }>('/api/me', { nickname })
}

// API-AUTH-011 비밀번호 변경·설정
export function changePassword(body: { currentPassword?: string; newPassword: string }): Promise<null> {
  return api.put<null>('/api/me/password', body)
}

// API-AUTH-014 회원 탈퇴 (비밀번호 확인)
export function withdraw(body: { password: string }): Promise<null> {
  return api.delete<null>('/api/me', { data: body })
}

// API-AUTH-015 프로필 사진 올리기
export function uploadProfileImage(file: File): Promise<{ profileImageUrl: string }> {
  const form = new FormData()
  form.append('file', file)
  return api.put<{ profileImageUrl: string }>('/api/me/profile-image', form, { timeout: UPLOAD_TIMEOUT_MS })
}

// API-AUTH-016 프로필 사진 삭제
export function deleteProfileImage(): Promise<null> {
  return api.delete<null>('/api/me/profile-image')
}
