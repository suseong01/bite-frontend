import { createRouter, createWebHistory } from 'vue-router'

import AwardPage from '@/pages/AwardPage.vue'
import ExplorePage from '@/pages/ExplorePage.vue'
import HomePage from '@/pages/HomePage.vue'
import MainLayout from '@/pages/MainLayout.vue'
import MyPage from '@/pages/MyPage.vue'
import NotFoundPage from '@/pages/NotFoundPage.vue'
import OauthCallbackPage from '@/pages/OauthCallbackPage.vue'
import RankingPage from '@/pages/RankingPage.vue'
import ReviewMapPage from '@/pages/ReviewMapPage.vue'
import ReviewWritePage from '@/pages/ReviewWritePage.vue'
import SavedListPage from '@/pages/SavedListPage.vue'
import SavedPage from '@/pages/SavedPage.vue'
import SearchPage from '@/pages/SearchPage.vue'
import StoreDetailPage from '@/pages/StoreDetailPage.vue'

import { scrollBehavior } from './scroll'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    /** 모바일 상단 헤더 없이 화면이 맨 위부터 그려진다 */
    hideMobileHeader?: boolean
    /** 웹 상단 헤더 없이 화면이 맨 위부터 그려진다 */
    hideWebHeader?: boolean
    /** 당겨서 새로고침을 막는다. 입력하던 내용이 사라지는 화면에 쓴다 */
    noPullRefresh?: boolean
  }
}

// 구글 로그인 콜백만 빼고 모든 화면은 공통 레이아웃 안에 들어간다.
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior,
  routes: [
    // S10 로그인·가입은 화면 위의 팝업이다. 백엔드가 보내는 /login?errorCode= 도 홈 위의 팝업으로 연다
    { path: '/login', redirect: (to) => ({ path: '/', query: { ...to.query, auth: 'login' } }) },
    { path: '/signup', redirect: (to) => ({ path: '/', query: { ...to.query, auth: 'signup' } }) },
    { path: '/oauth/callback', name: 'oauth-callback', component: OauthCallbackPage }, // S10
    {
      path: '/',
      component: MainLayout,
      children: [
        { path: '', name: 'home', component: HomePage, meta: { title: '홈' } }, // S01
        { path: 'search', name: 'search', component: SearchPage, meta: { title: '검색', hideMobileHeader: true } }, // S02
        { path: 'ranking', name: 'ranking', component: RankingPage, meta: { title: '랭킹' } }, // S05
        { path: 'award', name: 'award', component: AwardPage, meta: { title: 'BITE 100 선정' } }, // S06
        {
          path: 'explore', // S03
          name: 'explore',
          component: ExplorePage,
          meta: { title: '탐색', hideMobileHeader: true, hideWebHeader: true },
        },
        {
          path: 'stores/:storeId', // S04
          name: 'store-detail',
          component: StoreDetailPage,
          props: true,
          meta: { title: '가게 상세', hideMobileHeader: true },
        },
        {
          path: 'stores/:storeId/review', // S08
          name: 'review-write',
          component: ReviewWritePage,
          props: true,
          meta: { title: '리뷰 쓰기', hideMobileHeader: true, noPullRefresh: true },
        },
        {
          path: 'reviews', // S13
          name: 'reviews',
          component: ReviewMapPage,
          meta: { title: '리뷰', hideMobileHeader: true },
        },
        { path: 'saved', name: 'saved', component: SavedPage, meta: { title: '저장', hideMobileHeader: true } },
        {
          path: 'saved/all',
          name: 'saved-all',
          component: SavedListPage,
          props: { all: true },
          meta: { title: '저장', hideMobileHeader: true, hideWebHeader: true },
        },
        {
          path: 'saved/lists/:listId',
          name: 'saved-list',
          component: SavedListPage,
          props: true,
          meta: { title: '저장목록', hideMobileHeader: true, hideWebHeader: true },
        },
        { path: 'my', name: 'my', component: MyPage, meta: { title: 'MY', hideMobileHeader: true } }, // S09
        {
          path: 'my/follow', // S14. MY 위에 팝업으로 뜬다
          name: 'follow',
          component: MyPage,
          props: { follow: true },
          meta: { title: '팔로우', hideMobileHeader: true },
        },
        // 위에 없는 주소
        { path: ':pathMatch(.*)*', name: 'not-found', component: NotFoundPage, meta: { title: '찾을 수 없는 페이지' } },
      ],
    },
  ],
})

export default router
