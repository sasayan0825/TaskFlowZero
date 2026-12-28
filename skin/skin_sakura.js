// TaskFlowZero スキン: Sakura
// light / dark は CSS 変数の上書き。片方だけでも可。css は任意の追加スタイル。
TFZ_registerSkin({
  name: 'Sakura',
  light: { 'bg': '#fdf2f5', 'surface': '#ffffff', 'surface2': '#fcebf0', 'surface3': '#f8dce5', 'border': '#f1cdd8', 'border2': '#e4b0c0', 'text': '#4a2c38', 'muted': '#8d6573', 'accent': '#c9446f', 'accent2': '#a8335a' },
  dark: { 'bg': '#1a1218', 'surface': '#251a22', 'surface2': '#30222c', 'surface3': '#3e2c38', 'border': '#443040', 'border2': '#654759', 'text': '#f6e6ec', 'muted': '#b894a4', 'accent': '#cc4f7a', 'accent2': '#ff9dbb' },
  css: `html.tfz-skin{--radius:12px}
    html.tfz-skin .task-card{box-shadow:0 2px 8px rgba(201,68,111,.12)}
    html.tfz-skin:not(.light) .task-card{box-shadow:0 2px 10px rgba(0,0,0,.35)}
    html.tfz-skin:not(.light) .btn-primary:hover{background:#b83f69}`
});
