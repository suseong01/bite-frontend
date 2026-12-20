import { createRouter, createWebHistory } from 'vue-router'

import PlaceholderPage from '@/pages/PlaceholderPage.vue'
import RankingPage from '@/pages/RankingPage.vue'
import AppLayout from '@/shared/components/layout/AppLayout.vue'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
  }
}

// 모든 화면은 공통 레이아웃 안에 들어간다. 실제 화면이 생기면 PlaceholderPage를 교체한다.
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: AppLayout,
      children: [
        { path: '', name: 'home', component: PlaceholderPage, meta: { title: '홈' } }, // S01
        { path: 'search', name: 'search', component: PlaceholderPage, meta: { title: '검색' } }, // S02
        { path: 'ranking', name: 'ranking', component: RankingPage, meta: { title: '랭킹' } }, // S05
        { path: 'award', name: 'award', component: PlaceholderPage, meta: { title: 'BITE 100 선정' } }, // S06
        { path: 'explore', name: 'explore', component: PlaceholderPage, meta: { title: '탐색' } }, // S03
        { path: 'stores/:storeId', name: 'store-detail', component: PlaceholderPage, meta: { title: '가게 상세' } }, // S04
        { path: 'reviews', name: 'reviews', component: PlaceholderPage, meta: { title: '리뷰' } }, // S13
        { path: 'saved', name: 'saved', component: PlaceholderPage, meta: { title: '저장' } },
        { path: 'my', name: 'my', component: PlaceholderPage, meta: { title: 'MY' } }, // S09
      ],
    },
  ],
})

export default router
