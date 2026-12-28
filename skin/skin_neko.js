// TaskFlowZero スキン: neko（白猫=ライト / 黒猫=ダーク）→ 適用中は TaskFlowNeko
(function () {
  const WHITE = `url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2064%2064%27%3E%3Cpath%20d%3D%27M10%2030%20L11%207%20Q12%204%2015%206%20L26%2015%20Q32%2014%2038%2015%20L49%206%20Q52%204%2053%207%20L54%2030%20Q59%2038%2055%2046%20Q48%2059%2032%2059%20Q16%2059%209%2046%20Q5%2038%2010%2030Z%27%20fill%3D%27%23fff%27%20stroke%3D%27%2394808a%27%20stroke-width%3D%272%27%20stroke-linejoin%3D%27round%27/%3E%3Cpath%20d%3D%27M14%2021%20L15%2011%20L23%2017Z%20M50%2021%20L49%2011%20L41%2017Z%27%20fill%3D%27%23f2b9c6%27/%3E%3Cpath%20d%3D%27M16%2038%20Q22%2030%2028%2038%20M36%2038%20Q42%2030%2048%2038%27%20fill%3D%27none%27%20stroke%3D%27%234a3c46%27%20stroke-width%3D%273%27%20stroke-linecap%3D%27round%27/%3E%3Cpath%20d%3D%27M29%2044%20H35%20L32%2047Z%27%20fill%3D%27%23d98798%27/%3E%3Cpath%20d%3D%27M32%2047%20Q30%2051%2027%2049%20M32%2047%20Q34%2051%2037%2049%20M17%2044%20L3%2042%20M17%2048%20L5%2051%20M47%2044%20L61%2042%20M47%2048%20L59%2051%27%20fill%3D%27none%27%20stroke%3D%27%2394808a%27%20stroke-width%3D%271.4%27%20stroke-linecap%3D%27round%27/%3E%3C/svg%3E")`;
  const BLACK = `url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2064%2064%27%3E%3Cpath%20d%3D%27M10%2030%20L11%207%20Q12%204%2015%206%20L26%2015%20Q32%2014%2038%2015%20L49%206%20Q52%204%2053%207%20L54%2030%20Q59%2038%2055%2046%20Q48%2059%2032%2059%20Q16%2059%209%2046%20Q5%2038%2010%2030Z%27%20fill%3D%27%230c0b10%27%20stroke%3D%27%238a8196%27%20stroke-width%3D%272%27%20stroke-linejoin%3D%27round%27/%3E%3Cpath%20d%3D%27M14%2021%20L15%2011%20L23%2017Z%20M50%2021%20L49%2011%20L41%2017Z%27%20fill%3D%27%235a3f52%27/%3E%3Cpath%20d%3D%27M16%2038%20Q22%2030%2028%2038%20M36%2038%20Q42%2030%2048%2038%27%20fill%3D%27none%27%20stroke%3D%27%23e8c566%27%20stroke-width%3D%273%27%20stroke-linecap%3D%27round%27/%3E%3Cpath%20d%3D%27M29%2044%20H35%20L32%2047Z%27%20fill%3D%27%23b97f8e%27/%3E%3Cpath%20d%3D%27M32%2047%20Q30%2051%2027%2049%20M32%2047%20Q34%2051%2037%2049%20M17%2044%20L3%2042%20M17%2048%20L5%2051%20M47%2044%20L61%2042%20M47%2048%20L59%2051%27%20fill%3D%27none%27%20stroke%3D%27%238a8196%27%20stroke-width%3D%271.4%27%20stroke-linecap%3D%27round%27/%3E%3C/svg%3E")`;
  const PAW = `url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2064%2064%27%3E%3Cellipse%20cx%3D%2732%27%20cy%3D%2744%27%20rx%3D%2715%27%20ry%3D%2713%27/%3E%3Cellipse%20cx%3D%2711%27%20cy%3D%2729%27%20rx%3D%277%27%20ry%3D%279%27/%3E%3Cellipse%20cx%3D%2724%27%20cy%3D%2715%27%20rx%3D%277%27%20ry%3D%279%27/%3E%3Cellipse%20cx%3D%2741%27%20cy%3D%2715%27%20rx%3D%277%27%20ry%3D%279%27/%3E%3Cellipse%20cx%3D%2753%27%20cy%3D%2729%27%20rx%3D%277%27%20ry%3D%279%27/%3E%3C/svg%3E")`;

  TFZ_registerSkin({
    name: 'neko',
    light: { bg: '#f8f6f7', surface: '#ffffff', surface2: '#f4eff1', surface3: '#ebe3e7', border: '#e7dde1', border2: '#d2c3ca',
      text: '#453a41', muted: '#83737c', accent: '#a9586e', accent2: '#8c4259', radius: '12px', shadow: '0 10px 32px rgba(90,60,75,.14)',
      'col-todo': '#c4b5bc', 'col-inprogress': '#8fb4cc', 'col-review': '#d9a5b3', 'col-done': '#9cb59a' },
    dark: { bg: '#141318', surface: '#1d1b22', surface2: '#26232d', surface3: '#322e3a', border: '#332f3b', border2: '#4b4556',
      text: '#ede8ee', muted: '#a299aa', accent: '#d9b866', accent2: '#ecd08a', radius: '12px', shadow: '0 10px 32px rgba(0,0,0,.5)',
      'col-todo': '#6d6579', 'col-inprogress': '#7fa6bf', 'col-review': '#b98d9d', 'col-done': '#d9b866' },
    css: `/*neko-skin*/
    html.tfz-skin{--neko:${BLACK}}
    html.tfz-skin.light{--neko:${WHITE}}

    /* ロゴ: 猫の顔 + TaskFlowNeko */
    html.tfz-skin #logo{font-size:0;gap:8px}
    html.tfz-skin #logo::before{content:'';width:30px;height:30px;background:var(--neko) center/contain no-repeat}
    html.tfz-skin #logo::after{content:'TaskFlowNeko';font-size:18px;letter-spacing:0}

    /* 起動画面 */
    html.tfz-skin #file-loader>div:not([id]):not([class])>span{font-size:0!important;width:64px;height:64px;background:var(--neko) center/contain no-repeat}
    html.tfz-skin #file-loader>div:not([id]):not([class])>div>div:first-child{font-size:0!important;color:var(--accent2)!important;letter-spacing:0!important}
    html.tfz-skin #file-loader>div:not([id]):not([class])>div>div:first-child::after{content:'TaskFlowNeko';font-size:32px}
    html.tfz-skin #file-loader>div:not([id]):not([class])>div>div+div{color:var(--muted)!important}

    /* テーマ切替: 白猫 / 黒猫 */
    html.tfz-skin #theme-toggle{font-size:0;border-radius:999px}
    html.tfz-skin #theme-toggle::before{content:'';width:18px;height:18px;background:var(--neko) center/contain no-repeat}
    html.tfz-skin #theme-toggle::after{content:'黒猫';font-size:13px}
    html.tfz-skin.light #theme-toggle::after{content:'白猫'}

    /* ボタン */
    html.tfz-skin .btn{border-radius:999px}
    html.tfz-skin:not(.light) .btn-primary{color:#1d180a}

    /* 選択中のプロジェクトと、カードにそっと肉球 */
    html.tfz-skin #sidebar:not(.collapsed) .sidebar-item.active::after{content:'';width:13px;height:13px;flex-shrink:0;background:var(--accent);-webkit-mask:${PAW} center/contain no-repeat;mask:${PAW} center/contain no-repeat}
    html.tfz-skin .task-card::after{content:'';position:absolute;right:8px;bottom:8px;width:18px;height:18px;background:var(--accent);opacity:0;transform:rotate(-18deg);transition:opacity .25s;pointer-events:none;-webkit-mask:${PAW} center/contain no-repeat;mask:${PAW} center/contain no-repeat}
    html.tfz-skin .task-card:hover::after{opacity:.35}`
  });

  // タブ名も切り替える（別のスキンに変えたら元に戻す）
  if (window.__tfzNekoTitle) return;
  window.__tfzNekoTitle = true;
  const sync = () => {
    const st = document.getElementById('tfz-skin-style');
    const on = !!st && st.textContent.includes('/*neko-skin*/');
    const next = on ? document.title.replace('TaskFlowZero', 'TaskFlowNeko') : document.title.replace('TaskFlowNeko', 'TaskFlowZero');
    if (next !== document.title) document.title = next;
  };
  new MutationObserver(sync).observe(document.head, { childList: true, subtree: true });
})();
