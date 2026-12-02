// 기상청 격자 엑셀로 src/store/region.js 의 regions 배열을 다시 만든다.
// 엑셀: data.go.kr 기상청_단기예보 조회서비스(15084084) 참고문서 zip 안의 "격자_위경도(YYMM).xlsx"
// 사용법: npm run regions -- "<엑셀 경로>"
const fs = require('fs')
const path = require('path')
const { readSheet } = require('read-excel-file/node')

const REGION_FILE = path.resolve(__dirname, '../src/store/region.js')

async function main() {
  const file = process.argv[2]
  if (!file) {
    console.error('사용법: npm run regions -- "<격자_위경도 엑셀 경로>"')
    process.exit(1)
  }

  const [header, ...rows] = await readSheet(file)
  const cols = ['1단계', '2단계', '3단계', '격자 X', '격자 Y'].map(name => header.indexOf(name))
  if (cols.includes(-1)) {
    throw new Error(`엑셀 열 이름이 예상과 다릅니다: ${header.join(', ')}`)
  }

  const regions = []
  for (const row of rows) {
    const [si, gu, dong, x, y] = cols.map(i => row[i])
    // 시도·시군구 요약 행, 읍면동이 없는 지역(이어도)은 앱의 3단계 선택에 넣지 않는다
    if (!si || !gu || !dong) continue

    let siNode = regions.find(r => r.key === si)
    if (!siNode) regions.push(siNode = { key: si, children: [] })
    let guNode = siNode.children.find(g => g.key === gu)
    if (!guNode) siNode.children.push(guNode = { key: gu, children: [] })
    guNode.children.push({ key: dong, x, y })
  }
  sortByKey(regions)

  const source = fs.readFileSync(REGION_FILE, 'utf8')
  const pattern = /(\n {4}regions: \[\n)[\s\S]*?(\n {4}\]\n {2}\}\),)/
  if (!pattern.test(source)) {
    throw new Error('region.js 에서 regions 배열 위치를 찾지 못했습니다.')
  }
  fs.writeFileSync(REGION_FILE, source.replace(pattern, (_, start, end) => start + toText(regions, 6) + end))

  const guCount = regions.reduce((n, r) => n + r.children.length, 0)
  const dongCount = regions.reduce((n, r) => n + r.children.reduce((m, g) => m + g.children.length, 0), 0)
  console.log(`region.js 갱신: 시도 ${regions.length}, 시군구 ${guCount}, 읍면동 ${dongCount}`)
}

// 지역 선택 화면에 가나다순으로 보이도록 미리 정렬
function sortByKey(nodes) {
  nodes.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
  nodes.forEach(n => n.children && sortByKey(n.children))
}

// 기존 region.js 와 같은 모양(2칸 들여쓰기)으로 출력
function toText(nodes, indent) {
  const p = ' '.repeat(indent)
  return nodes.map(n => n.children
    ? `${p}{\n${p}  key: '${n.key}',\n${p}  children: [\n${toText(n.children, indent + 4)}\n${p}  ]\n${p}}`
    : `${p}{\n${p}  key: '${n.key}',\n${p}  value: {x: ${n.x}, y: ${n.y}}\n${p}}`
  ).join(',\n')
}

main().catch(err => {
  console.error(err.message)
  process.exit(1)
})
