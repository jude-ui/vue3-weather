// 기상청 단기예보 조회서비스(VilageFcstInfoService_2.0) 중계 Worker
// 서비스키는 Worker secret(SERVICE_KEY)에서만 읽는다.

const UPSTREAM = 'https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/'

// 앱에서 호출하는 오퍼레이션만 중계 (초단기실황, 초단기예보)
const OPERATIONS = ['getUltraSrtNcst', 'getUltraSrtFcst']

// 클라이언트에서 받는 파라미터. serviceKey는 받지 않는다.
const PARAMS = ['pageNo', 'numOfRows', 'dataType', 'base_date', 'base_time', 'nx', 'ny']

const ALLOWED_ORIGIN = /^(https:\/\/jude-ui\.github\.io|http:\/\/localhost(:\d+)?)$/

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || ''
    if (!ALLOWED_ORIGIN.test(origin)) {
      return new Response('Forbidden', { status: 403 })
    }

    const cors = {
      'Access-Control-Allow-Origin': origin,
      'Vary': 'Origin'
    }

    if (request.method !== 'GET') {
      return new Response('Method Not Allowed', { status: 405, headers: cors })
    }

    const { pathname, searchParams } = new URL(request.url)
    const operation = pathname.slice(1)
    if (!OPERATIONS.includes(operation)) {
      return new Response('Not Found', { status: 404, headers: cors })
    }

    if (!env.SERVICE_KEY) {
      return new Response('SERVICE_KEY is not set', { status: 500, headers: cors })
    }

    const url = new URL(UPSTREAM + operation)
    // data.go.kr의 Encoding / Decoding 키 중 어느 것을 넣어도 동작하도록 한 번 디코딩한 뒤 인코딩해서 붙인다
    url.searchParams.set('serviceKey', decodeURIComponent(env.SERVICE_KEY))
    for (const name of PARAMS) {
      const value = searchParams.get(name)
      if (value !== null) url.searchParams.set(name, value)
    }

    const res = await fetch(url)
    return new Response(res.body, {
      status: res.status,
      headers: {
        ...cors,
        'Content-Type': res.headers.get('Content-Type') || 'application/json'
      }
    })
  }
}
