// API-AUTH-004, API-AUTH-005의 `member`
export interface AuthMember {
  memberId: number
  nickname: string
  profileImageUrl: string | null
  role: 'USER' | 'ADMIN'
}

// API-AUTH-004, API-AUTH-005
export interface TokenResponse {
  accessToken: string
  expiresIn: number
  member: AuthMember
}

// API-AUTH-001
export interface SignupRequest {
  email: string
  password: string
  nickname: string
}

// API-AUTH-001
export interface SignupResponse {
  memberId: number
  email: string
  nickname: string
}

// API-AUTH-004
export interface LoginRequest {
  email: string
  password: string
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
