// S03 결과 목록, S13 내 리뷰 목록, 저장 화면·저장목록: 조건을 바꾸면 처음부터, "더 보기"는 다음 페이지를 이어 붙인다.
import { ref, shallowRef } from 'vue'

import type { PageResponse } from '@/shared/types'

const PAGE_SIZE = 20

export function usePagedList<T>(
  fetchPage: (page: number, size: number) => Promise<PageResponse<T>>,
  idOf: (item: T) => number,
) {
  const items = shallowRef<T[]>([])
  const totalCount = ref(0)
  const hasNext = ref(false)
  const loading = ref(true)
  const loadingMore = ref(false)
  /** 오류 종류(위치 실패, API 코드)는 화면이 나눈다 */
  const error = shallowRef<unknown>(null)
  const moreError = shallowRef<unknown>(null)
  let page = 0
  // 필터를 빠르게 바꾸면 응답이 뒤바뀔 수 있어 마지막 요청만 반영한다.
  let seq = 0

  /** keep: 지금 목록을 보여 둔 채 첫 페이지부터 다시 받는다 (저장 해제·빼기 뒤) */
  async function reload({ keep = false }: { keep?: boolean } = {}) {
    const current = ++seq
    loading.value = !keep
    loadingMore.value = false
    error.value = null
    moreError.value = null
    if (!keep) {
      items.value = []
      totalCount.value = 0
      hasNext.value = false
    }
    try {
      const data = await fetchPage(0, PAGE_SIZE)
      if (current !== seq) return
      page = 0
      items.value = data.items
      totalCount.value = data.totalCount
      hasNext.value = data.hasNext
    } catch (cause) {
      if (current === seq) error.value = cause
    } finally {
      if (current === seq) loading.value = false
    }
  }

  async function loadMore() {
    if (loading.value || loadingMore.value || !hasNext.value) return
    const current = seq
    loadingMore.value = true
    moreError.value = null
    try {
      const data = await fetchPage(page + 1, PAGE_SIZE)
      if (current !== seq) return
      page += 1
      // 그사이 순서가 바뀌면 다음 페이지에 앞에서 본 항목이 다시 올 수 있다.
      const seen = new Set(items.value.map(idOf))
      items.value = [...items.value, ...data.items.filter((item) => !seen.has(idOf(item)))]
      hasNext.value = data.hasNext
    } catch (cause) {
      if (current === seq) moreError.value = cause
    } finally {
      if (current === seq) loadingMore.value = false
    }
  }

  return { items, totalCount, hasNext, loading, loadingMore, error, moreError, reload, loadMore }
}
