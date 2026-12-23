// 설치한 앱의 시작 화면(index.html의 #splash)을 없앤다. 화면을 띄운 뒤에 부른다.

const finished = (element: Element) =>
  Promise.allSettled(element.getAnimations({ subtree: true }).map((animation) => animation.finished))

export async function hideSplash() {
  const splash = document.getElementById('splash')
  if (!splash) return
  if (!splash.hidden) {
    // 화면이 먼저 준비돼도 로고가 나타나는 효과는 끝까지 보여 준다
    await finished(splash)
    splash.dataset.closing = ''
    await finished(splash)
  }
  splash.remove()
}
