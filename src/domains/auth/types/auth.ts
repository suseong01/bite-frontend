// API-AUTH-005 (member는 토큰만 저장하므로 읽지 않는다)
export interface TokenResponse {
  accessToken: string
  expiresIn: number
}

// API-AUTH-009
export interface Me {
  memberId: number
  email: string
  nickname: string
  profileImageUrl: string | null
  role: 'USER' | 'ADMIN'
  hasPassword: boolean
  hasGoogle: boolean
  reviewCount: number
  followerCount: number
  followingCount: number
}
