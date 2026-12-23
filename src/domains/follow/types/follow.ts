// 회원 요약. API-FOLLOW-003·004·005가 같이 쓴다
export interface FollowMember {
  memberId: number
  nickname: string
  profileImageUrl: string | null
  /** 공개 리뷰 수 */
  reviewCount: number
  followedByMe: boolean
  /** 나 자신이면 팔로우 버튼을 숨긴다 */
  isMe: boolean
}
