<script setup lang="ts">
// 지도 위 가게 핀 (S03, S04, 저장목록 지도). 물방울 안에 물고기가 있다. 와이어프레임에 없어 사람이 정한 모양이다.
// 뾰족한 끝이 좌표에 닿는다. 골라서 커지거나 이름표가 붙어도 끝이 움직이지 않게, 커지는 그림은 칸 밖으로 넘치게 둔다.
// 크기는 쓰는 화면이 --map-pin-size, --map-pin-size-selected로 정한다. 이름표는 기본 슬롯에 넣는다.
defineProps<{ selected?: boolean }>()
</script>

<template>
  <span class="map-pin" :class="{ 'map-pin--selected': selected }">
    <svg class="map-pin__shape" viewBox="0 0 40 50" aria-hidden="true">
      <path class="map-pin__drop" d="M20 48C16 40 2 32 2 19A18 17.5 0 0 1 38 19C38 32 24 40 20 48z" />
      <path
        class="map-pin__fish"
        d="M8.5 20C11 14.5 16 12.5 20 13C23.5 13.4 26 16 27.5 18.2L32 14.5V25.5L27.5 21.8C26 24 23.5 26.6 20 27C16 27.5 11 25.5 8.5 20z"
      />
      <circle class="map-pin__eye" cx="15" cy="18.7" r="1.7" />
    </svg>
    <span v-if="$slots.default" class="map-pin__label"><slot /></span>
  </span>
</template>

<style scoped>
.map-pin {
  --pin-width: var(--map-pin-size, var(--size-map-pin));
  --pin-color: var(--color-brand);

  position: relative;
  display: block;
  width: var(--pin-width);
  aspect-ratio: 4 / 5;
}

.map-pin__shape {
  position: absolute;
  bottom: 0;
  left: 50%;
  width: var(--pin-width);
  max-width: none; /* 전역 svg 폭 제한을 풀어야 고른 핀이 커진다 */
  aspect-ratio: 4 / 5;
  overflow: visible;
  filter: drop-shadow(var(--shadow-float));
  transform: translateX(-50%);
}

.map-pin--selected .map-pin__shape {
  --pin-color: var(--color-brand-gradient-end);

  width: var(--map-pin-size-selected, var(--size-map-pin-lg));
}

.map-pin__drop {
  fill: var(--pin-color);
  stroke: var(--color-surface);
  stroke-width: 3px;
}

.map-pin__fish {
  fill: var(--color-surface);
}

.map-pin__eye {
  fill: var(--pin-color);
}

.map-pin__label {
  position: absolute;
  top: calc(100% + var(--space-1));
  left: 50%;
  /* 지도의 글자와 섞이지 않게 여백·테두리·그림자로 떼어 놓는다 */
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  box-shadow: var(--shadow-float);
  font-size: var(--font-size-body-sm);
  font-weight: var(--font-weight-bold);
  line-height: 1.2;
  color: var(--color-text);
  white-space: nowrap;
  transform: translateX(-50%);
}

/* 고른 핀이 부드럽게 커진다 */
.map-pin__shape {
  transition: width var(--duration-hover) var(--ease-out);
}

.map-pin__drop,
.map-pin__eye {
  transition: fill var(--duration-hover) var(--ease-out);
}

@media (max-width: 767px) {
  .map-pin__label {
    font-size: var(--font-size-small);
  }
}
</style>
