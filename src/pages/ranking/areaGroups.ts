// FUNC-RANKING-003 랭킹 화면의 동네 묶음. 범위는 구 단위이고, 칩 이름은 서울은 대표 동네, 그 외는 구 이름이다(사람이 정함).
// 시도·시군구 이름은 지역 목록(API-COMMON-002)의 name과 같아야 한다.
export interface AreaGroup {
  label: string
  guNames: string[]
}

export const AREA_GROUPS: Record<string, AreaGroup[]> = {
  서울특별시: [
    { label: '홍대/망원/신촌', guNames: ['마포구', '서대문구', '은평구'] },
    { label: '종로/서촌/북촌', guNames: ['종로구'] },
    { label: '명동/을지로/신당', guNames: ['중구'] },
    { label: '용산/서울역', guNames: ['용산구'] },
    { label: '성수/건대/왕십리', guNames: ['성동구', '광진구'] },
    { label: '청량리/상봉', guNames: ['동대문구', '중랑구'] },
    { label: '성북/수유/노원', guNames: ['성북구', '강북구', '노원구', '도봉구'] },
    { label: '강남/서초', guNames: ['강남구', '서초구'] },
    { label: '잠실/송파/천호', guNames: ['송파구', '강동구'] },
    { label: '여의도/목동/마곡', guNames: ['영등포구', '양천구', '강서구'] },
    { label: '신림/사당/구로', guNames: ['관악구', '동작구', '구로구', '금천구'] },
  ],
  부산광역시: [
    { label: '해운대구/기장', guNames: ['해운대구', '기장군'] },
    { label: '수영구/남구', guNames: ['수영구', '남구'] },
    { label: '부산진구(서면)/동구', guNames: ['부산진구', '동구'] },
    { label: '중구/서구/영도구', guNames: ['중구', '서구', '영도구'] },
    { label: '연제구/동래구/금정구', guNames: ['연제구', '동래구', '금정구'] },
    { label: '북구/사상구', guNames: ['북구', '사상구'] },
    { label: '강서구/사하구', guNames: ['강서구', '사하구'] },
  ],
  대구광역시: [
    { label: '중구/동구', guNames: ['중구', '동구'] },
    { label: '수성구/남구', guNames: ['수성구', '남구'] },
    { label: '북구/서구', guNames: ['북구', '서구'] },
    { label: '달서구/달성군', guNames: ['달서구', '달성군'] },
    { label: '군위군', guNames: ['군위군'] },
  ],
  대전광역시: [
    { label: '유성구/대덕구', guNames: ['유성구', '대덕구'] },
    { label: '서구/중구', guNames: ['서구', '중구'] },
    { label: '동구', guNames: ['동구'] },
  ],
}
