// 웹 상단 검색바에 보여 줄 글자. 비어 있으면 기본 안내 문구를 쓴다.
// 가게 상세는 검색바에 가게 이름이 들어간다 (docs/design/README.md "공통 내비게이션").
import { ref } from 'vue'

export const headerSearchText = ref('')
