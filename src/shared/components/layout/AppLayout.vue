<script setup lang="ts">
// 공통 레이아웃: 웹(레일 + 헤더) / 모바일(헤더 + 하단 바). 화면은 <RouterView />로 들어온다.
import { useRoute } from 'vue-router'

import MobileHeader from './MobileHeader.vue'
import MobileTabBar from './MobileTabBar.vue'
import PullRefresh from './PullRefresh.vue'
import SideRail from './SideRail.vue'
import WebHeader from './WebHeader.vue'

const route = useRoute()
</script>

<template>
  <div class="app-layout">
    <SideRail class="app-layout__rail" />
    <div class="app-layout__main">
      <WebHeader v-if="!route.meta.hideWebHeader" class="app-layout__web-header">
        <template v-if="$slots['header-actions']" #actions><slot name="header-actions" /></template>
      </WebHeader>
      <MobileHeader v-if="!route.meta.hideMobileHeader" class="app-layout__mobile-header" />
      <main class="app-layout__content">
        <!-- 화면이 바뀔 때 새 화면만 서서히 나타난다. 앞 화면이 사라지기를 기다리지 않는다 -->
        <RouterView v-slot="{ Component }"><component :is="Component" class="motion-fade" /></RouterView>
      </main>
    </div>
    <MobileTabBar class="app-layout__tab-bar" />
    <PullRefresh />
  </div>
</template>

<style scoped>
/* 모바일(기본) */
.app-layout .app-layout__rail,
.app-layout .app-layout__web-header {
  display: none;
}

.app-layout__content {
  padding-bottom: var(--tabbar-height);
}

/* 웹. 분기점 768px은 tokens.css 주석 참고. 미디어 쿼리는 CSS 변수를 쓸 수 없어 여기서만 값을 직접 쓴다. */
@media (min-width: 768px) {
  .app-layout {
    display: flex;
  }

  .app-layout .app-layout__rail,
  .app-layout .app-layout__web-header {
    display: flex;
  }

  .app-layout__main {
    flex: 1;
    min-width: 0;
  }

  .app-layout .app-layout__mobile-header,
  .app-layout .app-layout__tab-bar {
    display: none;
  }

  .app-layout__content {
    padding-bottom: 0;
  }
}
</style>
