const API = 'http://localhost:3060';
const outEl = document.getElementById('out');

function log(title, data, isError = false) {
  const time = new Date().toLocaleTimeString();
  const text = `[${time}] ${title}\n` + (typeof data === 'string' ? data : JSON.stringify(data, null, 2));
  outEl.textContent = `${text}\n\n${outEl.textContent}`;
  outEl.className = isError ? 'err' : 'ok';
}

async function doFetch(title, input, init) {
  try {
    const res = await fetch(input, init);
    const info = {
      ok: res.ok,
      status: res.status,
      statusText: res.statusText,
      headers: Object.fromEntries([...res.headers.entries()])
    };
    let body;
    try { body = await res.json(); } catch (_) { body = await res.text(); }
    log(title, { response: info, body });
  } catch (err) {
    log(`${title} (被浏览器拦截或网络错误)`, String(err), true);
  }
}

// Simple GET success
document.getElementById('btn-simple-ok').onclick = () =>
  doFetch('Simple GET 成功', `${API}/simple-ok`);

// Simple GET blocked
document.getElementById('btn-simple-block').onclick = () =>
  doFetch('Simple GET 被拦截', `${API}/simple-block`);

// Preflight OK (POST JSON + custom header)
document.getElementById('btn-preflight-ok').onclick = () =>
  doFetch('Preflight 成功', `${API}/preflight-ok`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Token': 'abc123'
    },
    body: JSON.stringify({ hello: 'world' })
  });

// Preflight bad headers (server missing X-Token in allowed headers)
document.getElementById('btn-preflight-bad').onclick = () =>
  doFetch('Preflight 失败', `${API}/preflight-bad-headers`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Token': 'abc123'
    },
    body: JSON.stringify({ hello: 'world' })
  });

// Credentials success
// 注意：即使浏览器可能不发送/保存第三方 Cookie，此处只用来演示 CORS 规则 (需要 ACAO=精确源 且 Access-Control-Allow-Credentials=true)

document.getElementById('btn-cred-ok').onclick = () =>
  doFetch('带凭证 成功', `${API}/cred-ok`, {
    credentials: 'include'
  });

// Credentials fail (* + credentials)
document.getElementById('btn-cred-bad').onclick = () =>
  doFetch('带凭证 失败 (* + credentials)', `${API}/cred-bad-origin`, {
    credentials: 'include'
  });

// Expose headers OK
// 可以读取 X-Demo 头，因为服务器通过 Access-Control-Expose-Headers 显式暴露

document.getElementById('btn-expose-ok').onclick = async () => {
  try {
    const res = await fetch(`${API}/expose-headers`);
    const x = res.headers.get('X-Demo');
    log('读取暴露的响应头 (X-Demo)', { xDemo: x });
  } catch (err) {
    log('读取暴露的响应头 失败', String(err), true);
  }
};

// Expose headers missing -> 读取将返回 null

document.getElementById('btn-expose-missing').onclick = async () => {
  try {
    const res = await fetch(`${API}/expose-headers-missing`);
    const x = res.headers.get('X-Demo');
    log('尝试读取未暴露的响应头', { xDemo: x });
  } catch (err) {
    log('尝试读取未暴露的响应头 失败', String(err), true);
  }
}; 