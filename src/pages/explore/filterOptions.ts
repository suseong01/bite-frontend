// S03 필터 칩의 글자와 선택 창에 보여 줄 항목
import type { CategoryNode, RegionNode } from '@/domains/common'
import { shortRegionName, sortByCitySize } from '@/shared/utils/regionName'

import type { Award, ExploreFilter, StoreSort } from './exploreFilter'

export type FilterKind = 'sort' | 'region' | 'category' | 'rating' | 'reviews'

export interface FilterOption {
  key: string
  label: string
  on: boolean
  patch: Partial<ExploreFilter>
  /** 아래 단계(구·군, 특화)를 이어서 고를 수 있어 창을 닫지 않는다 */
  keepOpen?: boolean
}

export interface FilterGroup {
  key: string
  options: FilterOption[]
}

export const FILTER_TITLE: Record<FilterKind, string> = {
  sort: '정렬',
  region: '지역',
  category: '음식 종류',
  rating: '평점 범위',
  reviews: '최소 리뷰 수',
}

export const AWARD_LABEL: Record<Award, string> = { MICHELIN: '미쉐린', BLUE_RIBBON: '블루리본' }

const SORT_LABEL: Partial<Record<StoreSort, string>> = {
  'weightedScore,desc': '평점순',
  'reviewCount,desc': '리뷰 많은순',
  'createdAt,desc': '최근 등록순',
  'weightedScore,asc': '평점 낮은순',
  'reviewCount,asc': '리뷰 적은순',
  'createdAt,asc': '오래된 등록순',
}
const SORT_CHOICES: StoreSort[] = ['weightedScore,desc', 'reviewCount,desc', 'createdAt,desc']
const RATING_CHOICES = [3, 3.5, 4, 4.5]
const REVIEW_CHOICES = [10, 50, 100]

export const sortLabel = (sort: StoreSort) => SORT_LABEL[sort] ?? ''

function findRegion(root: RegionNode | null, regionId: number | null) {
  for (const sido of root?.children ?? []) {
    if (sido.regionId === regionId) return { sido, sigungu: null }
    const sigungu = sido.children.find((region) => region.regionId === regionId)
    if (sigungu) return { sido, sigungu }
  }
  return null
}

function ratingLabel({ ratingMin, ratingMax }: ExploreFilter): string | null {
  if (ratingMax !== null) return `${(ratingMin ?? 1).toFixed(1)}~${ratingMax.toFixed(1)}`
  return ratingMin === null ? null : `${ratingMin.toFixed(1)} 이상`
}

/** 고른 값의 이름. 고르지 않았거나 목록을 아직 못 받았으면 null */
export function selectedLabel(
  kind: FilterKind,
  filter: ExploreFilter,
  root: RegionNode | null,
  categories: CategoryNode[],
): string | null {
  switch (kind) {
    case 'sort':
      return sortLabel(filter.sort)
    case 'region': {
      const found = findRegion(root, filter.regionId)
      if (!found) return null
      return [shortRegionName(found.sido.name), found.sigungu?.name].filter(Boolean).join(' ')
    }
    case 'category': {
      const category = categories.find((item) => item.categoryId === filter.categoryId)
      const specialty = categories
        .flatMap((item) => item.children)
        .find((item) => item.categoryId === filter.specialtyId)
      return [category?.name, specialty?.name].filter(Boolean).join(' · ') || null
    }
    case 'rating':
      return ratingLabel(filter)
    case 'reviews':
      return filter.minReviews === null ? null : `리뷰 ${filter.minReviews}개 이상`
  }
}

export function filterGroups(
  kind: FilterKind,
  filter: ExploreFilter,
  root: RegionNode | null,
  categories: CategoryNode[],
): FilterGroup[] {
  switch (kind) {
    case 'sort':
      return [
        {
          key: 'sort',
          options: SORT_CHOICES.map((sort) => ({
            key: sort,
            label: sortLabel(sort),
            on: filter.sort === sort,
            patch: { sort },
          })),
        },
      ]
    case 'region':
      return regionGroups(filter, root)
    case 'category':
      return categoryGroups(filter, categories)
    case 'rating':
      return [
        {
          key: 'rating',
          options: [
            {
              key: 'all',
              label: '전체',
              on: filter.ratingMin === null && filter.ratingMax === null,
              patch: { ratingMin: null, ratingMax: null },
            },
            ...RATING_CHOICES.map((rating) => ({
              key: String(rating),
              label: `${rating.toFixed(1)} 이상`,
              on: filter.ratingMin === rating && filter.ratingMax === null,
              patch: { ratingMin: rating, ratingMax: null },
            })),
          ],
        },
      ]
    case 'reviews':
      return [
        {
          key: 'reviews',
          options: [
            { key: 'all', label: '전체', on: filter.minReviews === null, patch: { minReviews: null } },
            ...REVIEW_CHOICES.map((count) => ({
              key: String(count),
              label: `${count}개 이상`,
              on: filter.minReviews === count,
              patch: { minReviews: count },
            })),
          ],
        },
      ]
  }
}

function regionGroups(filter: ExploreFilter, root: RegionNode | null): FilterGroup[] {
  if (!root) return []
  const found = findRegion(root, filter.regionId)
  const groups: FilterGroup[] = [
    {
      key: 'sido',
      options: [
        { key: 'all', label: shortRegionName(root.name), on: filter.regionId === null, patch: { regionId: null } },
        ...sortByCitySize(root.children, (sido) => sido.name).map((sido) => ({
          key: String(sido.regionId),
          label: shortRegionName(sido.name),
          on: found?.sido === sido,
          patch: { regionId: sido.regionId },
          keepOpen: sido.children.length > 0,
        })),
      ],
    },
  ]
  if (found?.sido.children.length) {
    groups.push({
      key: 'sigungu',
      options: [
        { key: 'all', label: '전체', on: !found.sigungu, patch: { regionId: found.sido.regionId } },
        ...found.sido.children.map((region) => ({
          key: String(region.regionId),
          label: region.name,
          on: found.sigungu === region,
          patch: { regionId: region.regionId },
        })),
      ],
    })
  }
  return groups
}

function categoryGroups(filter: ExploreFilter, categories: CategoryNode[]): FilterGroup[] {
  const selected = categories.find((category) => category.categoryId === filter.categoryId)
  // 내 주변(API-STORE-004)은 특화 카테고리로 거를 수 없다
  const specialties = filter.near ? [] : (selected?.children ?? [])
  const groups: FilterGroup[] = [
    {
      key: 'category',
      options: [
        {
          key: 'all',
          label: '전체',
          on: filter.categoryId === null && filter.specialtyId === null,
          patch: { categoryId: null, specialtyId: null },
        },
        ...categories.map((category) => ({
          key: String(category.categoryId),
          label: category.name,
          on: category === selected,
          patch: { categoryId: category.categoryId, specialtyId: null },
          keepOpen: !filter.near && category.children.length > 0,
        })),
      ],
    },
  ]
  if (specialties.length) {
    groups.push({
      key: 'specialty',
      options: [
        { key: 'all', label: '전체', on: filter.specialtyId === null, patch: { specialtyId: null } },
        ...specialties.map((specialty) => ({
          key: String(specialty.categoryId),
          label: specialty.name,
          on: filter.specialtyId === specialty.categoryId,
          patch: { specialtyId: specialty.categoryId },
        })),
      ],
    })
  }
  return groups
}
