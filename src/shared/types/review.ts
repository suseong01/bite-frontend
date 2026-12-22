// docs/apis/conventions.md "리뷰 카드(reviewCard)". 가게별 리뷰·피드·내 리뷰·북마크가 같이 쓴다.
export interface ReviewCard {
  reviewId: number
  rating: number
  content: string
  menus: string[]
  photos: { photoId: number; url: string; sortOrder: number }[]
  createdAt: string
  reviewer: {
    memberId: number
    nickname: string
    profileImageUrl: string | null
    expertCategories: string[]
  }
  store: { storeId: number; name: string }
}
