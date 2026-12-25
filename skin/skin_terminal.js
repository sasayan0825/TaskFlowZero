// TaskFlowZero スキン: Terminal
// light / dark は CSS 変数の上書き。片方だけでも可。css は任意の追加スタイル。
TFZ_registerSkin({
  name: 'Terminal',
  dark: { 'bg': '#050805', 'surface': '#0a100a', 'surface2': '#101a10', 'surface3': '#172617', 'border': '#1f3a1f', 'border2': '#2c542c', 'text': '#b6f5b6', 'muted': '#5f9e5f', 'accent': '#33ff66', 'accent2': '#7dff9d' },
  css: `html.tfz-skin{--radius:0px;--shadow:0 0 0 1px #2c542c}
    html.tfz-skin body{font-family:'JetBrains Mono',monospace}
    html.tfz-skin .btn-primary{color:#031003}`
});
