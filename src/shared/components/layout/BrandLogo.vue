<script setup lang="ts">
// BITE 로고. 그림을 바꾸면 public/favicon.svg·favicon.ico도 같이 바꾼다. 웹 레일은 세로(stacked), 모바일 헤더는 가로로 쓴다.
import { useId } from 'vue'

defineProps<{ stacked?: boolean }>()

// 로고가 화면에 둘(레일·모바일 헤더) 있어서 그라데이션 id를 겹치지 않게 만든다.
const gradientId = useId()
</script>

<template>
  <RouterLink to="/" class="brand-logo" :class="{ 'brand-logo--stacked': stacked }" aria-label="BITE 홈">
    <svg class="brand-logo__mark" viewBox="180 191 880 880" fill="none" aria-hidden="true">
      <defs>
        <linearGradient :id="gradientId" x1="230" y1="650" x2="960" y2="850" gradientUnits="userSpaceOnUse">
          <stop style="stop-color: var(--color-brand-gradient-start)" />
          <stop offset="1" style="stop-color: var(--color-brand-gradient-end)" />
        </linearGradient>
      </defs>
      <!-- 물줄기는 알파벳 B 모양이다 -->
      <g fill="var(--color-brand-gradient-start)">
        <path
          d="M452 270C464 212 530 219 531 263C530 280 500 350 474 420C468 444 432 440 434 412C435 365 444 316 452 270z"
        />
        <path
          d="M544 266C557 225 631 230 631 276C628 322 574 314 544 317C530 317 528 310 531 298C535 291 539 272 544 266z"
        />
        <path
          d="M514 352C549 314 641 310 641 371C635 430 566 426 508 428C498 428 488 421 493 408C500 386 507 374 514 352z"
        />
      </g>
      <path
        d="M194 777C194 599 349 439 564 439C724 440 852 509 915 659C959 611 992 573 1029 533C1031 529 1038 531 1040 544C1054 608 1045 709 980 777C976 927 804 1036 554 1035C351 1035 206 932 194 777z"
        :fill="`url(#${gradientId})`"
      />
      <circle cx="393" cy="703" r="45" fill="var(--color-surface)" />
    </svg>
    <span class="brand-logo__text">BITE</span>
  </RouterLink>
</template>

<style scoped>
.brand-logo {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text);
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-bold);
  letter-spacing: var(--letter-spacing-tight);
  text-decoration: none;
}

.brand-logo__mark {
  width: var(--icon-size-tabbar);
  height: var(--icon-size-tabbar);
}

.brand-logo--stacked {
  flex-direction: column;
  justify-content: center;
  gap: var(--space-1);
  font-size: var(--font-size-body);
}
</style>
