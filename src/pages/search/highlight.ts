// FUNC-STORE-005 가게 이름에서 검색어와 같은 부분을 나눈다. 화면은 match인 조각을 굵게 보여 준다.
export interface TextPart {
  text: string
  match: boolean
}

export function splitByKeyword(name: string, keyword: string): TextPart[] {
  const needle = keyword.trim().toLowerCase()
  const lower = name.toLowerCase()
  // 소문자로 바꾸면 길이가 달라지는 글자가 있으면 위치가 어긋나므로 나누지 않는다.
  if (!needle || lower.length !== name.length) return [{ text: name, match: false }]

  const parts: TextPart[] = []
  let from = 0
  for (let at = lower.indexOf(needle); at !== -1; at = lower.indexOf(needle, from)) {
    if (at > from) parts.push({ text: name.slice(from, at), match: false })
    from = at + needle.length
    parts.push({ text: name.slice(at, from), match: true })
  }
  if (from < name.length) parts.push({ text: name.slice(from), match: false })
  return parts
}
