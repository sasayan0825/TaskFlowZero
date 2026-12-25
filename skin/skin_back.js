// TaskFlowZero スキン: back（緑のヘッダーと白基調・ライトのみ）
TFZ_registerSkin({
  name: 'back',
  light: { bg: '#f5f5f2', surface: '#ffffff', surface2: '#f0f2ef', surface3: '#e3e8e3', border: '#dde2dd', border2: '#c3ccc4',
    text: '#333333', muted: '#707070', accent: '#2c9a7a', accent2: '#1f7a60',
    'col-todo': '#ed8077', 'col-inprogress': '#4488c5', 'col-review': '#5eb5a6', 'col-done': '#7ea800' },
  css: `
    html.tfz-skin #header{background:#2c9a7a;border-bottom-color:#237d63;--text:#fff;--muted:rgba(255,255,255,.8);--accent:#fff;--accent2:#fff;
      --surface2:rgba(255,255,255,.14);--surface3:rgba(255,255,255,.26);--border:rgba(255,255,255,.35);--border2:rgba(255,255,255,.55);color:#fff}
    /* ヘッダー内のドロップダウンとボタンは本文の配色に戻す */
    html.tfz-skin #account-dropdown,html.tfz-skin #header .btn-primary{
      --text:#333;--muted:#707070;--accent:#2c9a7a;--accent2:#1f7a60;--surface2:#f0f2ef;--surface3:#e3e8e3;--border:#dde2dd;--border2:#c3ccc4;color:var(--text)}
    html.tfz-skin #header .btn-primary{background:#fff;color:#1f7a60}
    html.tfz-skin #header #file-dot.connected{background:#c8f560;box-shadow:0 0 6px #c8f560}
  `
});
