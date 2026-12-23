<script setup lang="ts">
// S01 소개 카드의 그림. 보드에 없어 사람이 맡긴 모양이고 직접 그렸다(미슐랭·블루리본의 공식 로고는 쓰지 않는다).
// 흰색과 옅은 흰색만 쓰고 금색은 한 곳에만 둔다. 파낸 곳은 카드 색(--card-color)이다. 120×120 좌표 기준.
import type { CollectionKey } from './homeView'

defineProps<{ name: CollectionKey }>()

const STAR = 'M0-10 2.9-3.6 9.8-2.9 4.6 1.8 6.1 8.6 0 5.1-6.1 8.6-4.6 1.8-9.8-2.9-2.9-3.6z'
const LEAF = 'M0-10C6-5 6 5 0 10-6 5-6-5 0-10z'
// 월계관 잎이 붙는 각도(아래에서 위로)
const LEAF_ANGLES = [150, 124, 98, 72, 46]
</script>

<template>
  <svg class="art" viewBox="0 0 120 120" aria-hidden="true">
    <!-- 월계관 안의 고래 로고 (BrandLogo.vue와 같은 그림) -->
    <template v-if="name === 'bite100'">
      <g class="art__soft">
        <template v-for="angle in LEAF_ANGLES" :key="angle">
          <path :d="LEAF" :transform="`rotate(${angle} 60 60) translate(60 14) rotate(-62)`" />
          <path :d="LEAF" :transform="`rotate(${-angle} 60 60) translate(60 14) rotate(62)`" />
        </template>
      </g>
      <path class="art__accent" :d="STAR" transform="translate(60 14)" />
      <g transform="translate(33 30) scale(0.0625) translate(-180 -191)">
        <path
          class="art__main"
          d="M452 270C464 212 530 219 531 263C530 280 500 350 474 420C468 444 432 440 434 412C435 365 444 316 452 270zM544 266C557 225 631 230 631 276C628 322 574 314 544 317C530 317 528 310 531 298C535 291 539 272 544 266zM514 352C549 314 641 310 641 371C635 430 566 426 508 428C498 428 488 421 493 408C500 386 507 374 514 352zM194 777C194 599 349 439 564 439C724 440 852 509 915 659C959 611 992 573 1029 533C1031 529 1038 531 1040 544C1054 608 1045 709 980 777C976 927 804 1036 554 1035C351 1035 206 932 194 777z"
        />
        <circle class="art__cut" cx="393" cy="703" r="45" />
      </g>
    </template>

    <!-- 별과 은쟁반 뚜껑 -->
    <template v-else-if="name === 'michelin'">
      <path class="art__accent" :d="STAR" transform="translate(60 24) scale(1.2)" />
      <circle class="art__main" cx="60" cy="47" r="5" />
      <path class="art__main" d="M24 88a36 36 0 0 1 72 0z" />
      <rect class="art__soft" x="14" y="92" width="92" height="6" rx="3" />
    </template>

    <!-- 리본 훈장 -->
    <template v-else-if="name === 'blueribbon'">
      <path class="art__soft" d="M42 70 32 108l13-6 9 11 6-29 6 29 9-11 13 6-10-38z" />
      <circle class="art__main" cx="60" cy="48" r="34" />
      <circle class="art__cut" cx="60" cy="48" r="25" />
      <path class="art__accent" :d="STAR" transform="translate(60 49) scale(1.4)" />
    </template>

    <!-- 차양이 달린 새 가게 -->
    <template v-else-if="name === 'new'">
      <path class="art__soft" d="M27 56h66v46H27z" />
      <path
        class="art__main"
        d="M30 26h60l12 28a10.500 10.500 0 0 1-21 0 10.500 10.500 0 0 1-21 0 10.500 10.500 0 0 1-21 0 10.500 10.500 0 0 1-21 0z"
      />
      <path class="art__main" d="M64 74a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v28H64z" />
      <rect class="art__main" x="36" y="71" width="20" height="16" rx="3" />
    </template>

    <!-- 김이 나는 라멘 그릇 -->
    <template v-else>
      <path class="art__line" d="M48 46c-6-7 6-12 0-20M64 46c-6-7 6-12 0-20" />
      <path class="art__line" d="M78 52 96 18M88 52l19-29" />
      <path class="art__main" d="M14 60h92c0 20-11 33-27 39H41C25 93 14 80 14 60z" />
      <rect class="art__soft" x="42" y="102" width="36" height="6" rx="3" />
      <circle class="art__accent" cx="60" cy="78" r="7" />
    </template>
  </svg>
</template>

<style scoped>
.art__main {
  fill: var(--color-surface);
}

.art__soft {
  fill: var(--color-surface);
  opacity: 0.45;
}

.art__accent {
  fill: var(--color-art-accent);
}

.art__cut {
  fill: var(--card-color);
}

.art__line {
  fill: none;
  stroke: var(--color-surface);
  stroke-width: 4;
  stroke-linecap: round;
  opacity: 0.45;
}
</style>
