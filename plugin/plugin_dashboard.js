// ================================================================
//  plugin_dashboard.js  - TaskFlow ダッシュボードプラグイン
//  plugin/ フォルダに置いて、設定画面の「プラグイン」から導入してください
//
//  プロジェクトのビュータブ（リスト・カンバン・ガントなどと並ぶ）に
//  「📈 ダッシュボード」を追加します。管理者向けの集計画面です。
//    1. サマリー      … 進捗率・期限切れ/今日/7日以内・SP・工数
//    2. マイルストーン別 … 進捗率・期間の経過率・遅れ判定
//    3. メンバー別の負荷 … 未完了件数・SP・工数・期限の状況
//
//  サイドバーの「📈 ダッシュボード（全体）」からは、全プロジェクトを横断した画面を開けます。
//    ・プロジェクト別の一覧（進捗率・経過率・遅れ判定）、期限の状況とメンバー別の負荷のグラフ
//    ・グラフは外部のライブラリを使わず、インラインのSVG/CSSだけで描いています
//
//  進捗率と期限の判定は、本体の画面と同じ計算を使います
//  （TaskFlow.calcProgress / TaskFlow.relDue。本体 v1.4.4 以降が必要）
//  子タスクを持つ親タスクは、件数・SP・工数・進捗率の集計に含めず、子タスクで数えます
//  （TaskFlow.aggregateTasks。本体 v1.5.0 以降。無い場合は全タスクを数えます）
// ================================================================

(function () {
  'use strict';

  var PLUGIN_ID = 'dashboard';
  var VIEW_ID   = 'dashboard';

  // ── 利用可否の判定（Pro 機能化するときは、ここだけを差し替える） ──
  function isAllowed() { return true; }

  // ── プラグインメタ情報 ───────────────────────────────────
  if (typeof TaskFlow !== 'undefined' && typeof TaskFlow.registerPlugin === 'function') {
    TaskFlow.registerPlugin({
      id:          PLUGIN_ID,
      name:        'ダッシュボード',
      description: 'プロジェクトの状況（進捗率・期限の状況・マイルストーン別の遅れ・メンバー別の負荷）を' +
                   '1画面で確認できるビュータブと、全プロジェクトを横断して見られるサイドバーの画面を追加します。' +
                   '本体 v1.4.4 以降が必要です。',
      version:     '1.1.1',
      settings: [
        {
          key:         'lateGapPt',
          label:       '「遅れ」と判定する差（ポイント）',
          description: '期間の経過率より進捗率がこの値以上低いマイルストーンを「遅れ」にします',
          type:        'number',
          default:     15,
        },
        {
          key:         'warnGapPt',
          label:       '「注意」と判定する差（ポイント）',
          description: '期間の経過率より進捗率がこの値以上低いマイルストーンを「注意」にします（「遅れ」より小さい値にしてください）',
          type:        'number',
          default:     5,
        },
      ],
    });
  }

  // ── 言語定義 ─────────────────────────────────────────────
  var DICT = {
    ja: {
      tab:          '📈 ダッシュボード',
      title:        'ダッシュボード',
      asOf:         function (d) { return d + ' 時点'; },
      noProject:    'プロジェクトを選択してください',
      noTasks:      'このプロジェクトにはタスクがありません',
      needApi:      'このプラグインは本体 v1.4.4 以降で使えます（TaskFlow.calcProgress / relDue が必要です）',
      notAllowed:   'このダッシュボードは、現在のライセンスでは利用できません',
      secSummary:   'サマリー',
      secMs:        'マイルストーン別',
      secMembers:   'メンバー別の負荷',
      cProgress:    '進捗率',
      cProgressSub: function (done, total, spDone, spTotal) {
        return '完了 ' + done + '/' + total + '件' + (spTotal > 0 ? '・' + spDone + '/' + spTotal + 'SP' : '');
      },
      cProgressCl:  function (n) { return 'チェックリスト込み ' + n + '%'; },
      cOverdue:     '期限切れ',
      cToday:       '今日が期限',
      cNear:        '7日以内',
      cOpenSuffix:  '件（未完了）',
      cSp:          'SP（完了/全体）',
      cSpSub:       function (n) { return n > 0 ? 'SP未設定 ' + n + '件' : 'すべてSP設定済み'; },
      cHours:       '工数（実績/見積）',
      cHoursSub:    function (rate) { return rate === null ? '見積が未入力です' : '消化率 ' + rate + '%'; },
      unitH:        'h',
      thMs:         'マイルストーン',
      thDue:        '期限',
      thProgress:   '進捗率',
      thElapsed:    '経過率',
      thOpen:       '未完了',
      thOverdue:    '期限切れ',
      thJudge:      '判定',
      msNone:       '（マイルストーン未設定）',
      judge: {
        done:   '✅ 完了',
        over:   '🔴 期限超過',
        late:   '🔴 遅れ',
        warn:   '🟡 注意',
        ok:     '🟢 順調',
        nodate: '—（期間未設定）',
        none:   '—',
      },
      thMember:     'メンバー',
      thSp:         'SP',
      thEst:        '見積(h)',
      thAct:        '実績(h)',
      thToday:      '今日',
      thNear:       '7日以内',
      thDone:       '完了',
      unassigned:   '（未アサイン）',
      helpTitle:    '数値の見方',
      help: function (late, warn) {
        return [
          '進捗率：完了タスクの重み合計 ÷ 全タスクの重み合計です。重みはSPで、SP未設定のタスクは設定済みタスクの平均SPで換算します。プロジェクト一覧・バーンダウンと同じ数字です。',
          '経過率：マイルストーンの開始日〜期限のうち、今日までに過ぎた期間の割合です。',
          '判定：経過率から進捗率を引いた差が ' + late + ' ポイント以上なら「遅れ」、' + warn + ' ポイント以上なら「注意」です。期限を過ぎても未完了のタスクがあれば「期限超過」にします。しきい値は設定画面の「プラグイン」で変えられます。',
          '期限切れ・今日・7日以内：未完了タスクだけを数えます。「7日以内」は明日から7日後までです。',
          '工数：実績・見積とも、タスクに入力された値の合計です。メンバー別は未完了タスクの合計で、SPも未完了分です。',
        ];
      },
      // ── 全体（プロジェクト横断）画面 ──
      sidebar:      'ダッシュボード（全体）',
      ovTitle:      'ダッシュボード（全プロジェクト）',
      ovEmpty:      '表示できるプロジェクトがありません',
      ovArchived:   function (n) { return '完了済みのプロジェクトも含める（' + n + '件）'; },
      ovHint:       '行をクリックすると、そのプロジェクトのダッシュボードを開きます',
      ovSecProj:    'プロジェクト別',
      ovSecDue:     '期限の状況（未完了タスクの内訳）',
      ovSecMembers: 'メンバー別の負荷（プロジェクト横断）',
      cProjects:    'プロジェクト数',
      cBehind:      '遅れ・期限超過',
      cBehindSub:   '個のプロジェクト',
      cUnassigned:  '担当なしの未完了タスク',
      cAllProgress: '全体の進捗率',
      thProject:    'プロジェクト',
      thTasks:      'タスク',
      lgDone:       '完了',
      lgLater:      '7日より先・期限なし',
      lgNear:       '7日以内',
      lgToday:      '今日',
      lgOverdue:    '期限切れ',
      memberStat:   function (open, sp, over) { return open + '件・' + sp + 'SP' + (over > 0 ? '・期限切れ ' + over : ''); },
      memberNote:   '棒の長さは未完了のSP（SP未設定のタスクは、そのプロジェクトの平均SPで換算）、色はプロジェクトです',
      segTitle:     function (label, n) { return label + ' ' + n + '件'; },
      elapsedMark:  '縦線＝期間の経過率',
      helpOv: [
        '全体の進捗率：表示中のすべてのプロジェクトのタスクをまとめて、単体のダッシュボードと同じ方法（SPで重み付け）で計算します。',
        '棒の縦線：プロジェクトの開始日〜終了日のうち、今日までに過ぎた割合です。線より棒が短いと、予定より遅れ気味です（日付が未設定のプロジェクトには線が出ません）。',
        '判定：プロジェクト内のマイルストーンの判定のうち、最も悪いものです。マイルストーンがないプロジェクトは、プロジェクトの期間で判定します。しきい値は、設定画面の「プラグイン」で変えられます。',
        '期限の状況：未完了タスクを期限の近さで分けた内訳に、完了を加えたものです。',
        'メンバー別：担当者の名前が完全に同じものを、同じ人として数えます。',
      ],
    },
    en: {
      tab:          '📈 Dashboard',
      title:        'Dashboard',
      asOf:         function (d) { return 'As of ' + d; },
      noProject:    'Please select a project',
      noTasks:      'This project has no tasks',
      needApi:      'This plugin requires TaskFlowZero v1.4.4 or later (TaskFlow.calcProgress / relDue are needed)',
      notAllowed:   'This dashboard is not available with the current license',
      secSummary:   'Summary',
      secMs:        'By milestone',
      secMembers:   'Workload by member',
      cProgress:    'Progress',
      cProgressSub: function (done, total, spDone, spTotal) {
        return 'Done ' + done + '/' + total + ' tasks' + (spTotal > 0 ? ' · ' + spDone + '/' + spTotal + ' SP' : '');
      },
      cProgressCl:  function (n) { return 'Incl. checklists ' + n + '%'; },
      cOverdue:     'Overdue',
      cToday:       'Due today',
      cNear:        'Within 7 days',
      cOpenSuffix:  ' (open tasks)',
      cSp:          'SP (done / total)',
      cSpSub:       function (n) { return n > 0 ? n + ' task(s) without SP' : 'All tasks have SP'; },
      cHours:       'Hours (actual / est.)',
      cHoursSub:    function (rate) { return rate === null ? 'No estimates entered' : 'Used ' + rate + '%'; },
      unitH:        'h',
      thMs:         'Milestone',
      thDue:        'Due',
      thProgress:   'Progress',
      thElapsed:    'Elapsed',
      thOpen:       'Open',
      thOverdue:    'Overdue',
      thJudge:      'Status',
      msNone:       '(No milestone)',
      judge: {
        done:   '✅ Done',
        over:   '🔴 Past due',
        late:   '🔴 Behind',
        warn:   '🟡 Watch',
        ok:     '🟢 On track',
        nodate: '— (no dates)',
        none:   '—',
      },
      thMember:     'Member',
      thSp:         'SP',
      thEst:        'Est. (h)',
      thAct:        'Actual (h)',
      thToday:      'Today',
      thNear:       '7 days',
      thDone:       'Done',
      unassigned:   '(Unassigned)',
      helpTitle:    'How to read these numbers',
      help: function (late, warn) {
        return [
          'Progress: total weight of completed tasks ÷ total weight of all tasks. The weight is the SP; tasks without SP are counted as the average SP of tasks that have one. Same number as the project list and burndown.',
          'Elapsed: the share of the milestone period (start date to due date) that has passed as of today.',
          'Status: "Behind" when progress is ' + late + ' points or more below the elapsed rate, "Watch" when ' + warn + ' points or more. "Past due" when open tasks remain after the due date. Thresholds can be changed in Settings → Plugins.',
          'Overdue / Today / 7 days: open tasks only. "7 days" means tomorrow through 7 days from now.',
          'Hours: sums of the values entered on tasks. The member table sums open tasks only, and its SP is also for open tasks.',
        ];
      },
      // ── Overview across all projects ──
      sidebar:      'Dashboard (All)',
      ovTitle:      'Dashboard (All projects)',
      ovEmpty:      'No projects to show',
      ovArchived:   function (n) { return 'Include completed projects (' + n + ')'; },
      ovHint:       'Click a row to open that project\'s dashboard',
      ovSecProj:    'By project',
      ovSecDue:     'Due-date status (open tasks)',
      ovSecMembers: 'Workload by member (all projects)',
      cProjects:    'Projects',
      cBehind:      'Behind / past due',
      cBehindSub:   'project(s)',
      cUnassigned:  'Open tasks without assignee',
      cAllProgress: 'Overall progress',
      thProject:    'Project',
      thTasks:      'Tasks',
      lgDone:       'Done',
      lgLater:      'Later than 7 days / no due date',
      lgNear:       'Within 7 days',
      lgToday:      'Today',
      lgOverdue:    'Overdue',
      memberStat:   function (open, sp, over) { return open + (open === 1 ? ' task' : ' tasks') + ' · ' + sp + ' SP' + (over > 0 ? ' · ' + over + ' overdue' : ''); },
      memberNote:   'Bar length = open SP (tasks without SP count as that project\'s average SP). Colors are projects.',
      segTitle:     function (label, n) { return label + ': ' + n; },
      elapsedMark:  'Vertical line = elapsed share of the period',
      helpOv: [
        'Overall progress: all tasks of the projects shown, calculated the same way as the single-project dashboard (weighted by SP).',
        'Vertical line on the bar: the share of the project period (start to end date) that has passed as of today. A bar shorter than the line means behind schedule (no line when dates are not set).',
        'Status: the worst status among the project\'s milestones. Projects without milestones are judged by the project period. Thresholds can be changed in Settings → Plugins.',
        'Due-date status: open tasks split by how close the due date is, plus completed tasks.',
        'By member: assignee names that match exactly are counted as the same person.',
      ],
    },
  };

  var _lang = localStorage.getItem('taskflow_lang') || 'ja';
  function t() { return DICT[_lang] || DICT.ja; }

  // ── 設定値 ───────────────────────────────────────────────
  function getCfg() {
    var cfg = { lateGapPt: 15, warnGapPt: 5 };
    if (typeof TaskFlow !== 'undefined' && typeof TaskFlow.getPluginConfig === 'function') {
      var c = TaskFlow.getPluginConfig(PLUGIN_ID) || {};
      var late = Number(c.lateGapPt), warn = Number(c.warnGapPt);
      if (isFinite(late) && late >= 0) cfg.lateGapPt = late;
      if (isFinite(warn) && warn >= 0) cfg.warnGapPt = warn;
    }
    if (cfg.warnGapPt > cfg.lateGapPt) cfg.warnGapPt = cfg.lateGapPt;   // 「注意」は「遅れ」以下にそろえる
    return cfg;
  }

  // ── ユーティリティ ───────────────────────────────────────
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function localToday() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }
  function dateStr(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function parseDate(s) {
    if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    var d = new Date(s + 'T00:00:00');
    return isNaN(d.getTime()) ? null : d;
  }
  function fmtDate(s) { return s ? String(s).replace(/-/g, '/') : '—'; }
  function num(v) { var n = Number(v); return isFinite(n) && n > 0 ? n : 0; }
  // 集計の対象にするタスク。子タスクを持つ親タスクは除く（子で数えて二重計上を避ける。本体 v1.5.0 以降）
  function aggTasksOf(p) {
    var ts = p.tasks || [];
    return (typeof TaskFlow.aggregateTasks === 'function') ? TaskFlow.aggregateTasks(p.id, ts) : ts;
  }
  function fmtH(n) { return String(Math.round(n * 10) / 10); }
  function pct(r) { return Math.round(r * 100); }
  var DAY = 86400000;

  // マイルストーン期間の経過率（0〜1）。期間が未設定・不正なら null
  function elapsedRate(m, today) {
    var s = parseDate(m && m.startDate), e = parseDate(m && m.endDate);
    if (!s || !e || e <= s) return null;
    return Math.min(1, Math.max(0, (today - s) / (e - s)));
  }

  // 期限の状況（未完了タスクのみ）。本体の relDue と同じ判定
  function dueCounts(tasks) {
    var c = { overdue: 0, today: 0, near: 0 };
    tasks.forEach(function (tk) {
      var r = TaskFlow.relDue(tk);
      if (r && c[r.level] !== undefined) c[r.level]++;
    });
    return c;
  }

  function judgeMs(m, tasks, prog, today, cfg) {
    if (!tasks.length) return 'none';
    if (prog.done >= tasks.length) return 'done';
    var end = parseDate(m && m.endDate);
    if (end && end < today) return 'over';
    var el = elapsedRate(m, today);
    if (el === null) return 'nodate';
    var gap = el * 100 - prog.rate * 100;
    if (gap >= cfg.lateGapPt) return 'late';
    if (gap >= cfg.warnGapPt) return 'warn';
    return 'ok';
  }

  // ── スタイル（本体のテーマ変数を使うので、ライト／ダークに追従する） ──
  var STYLE =
    '<style>' +
    '.tfz-dash{padding:20px 24px 32px;max-width:1100px;width:100%;box-sizing:border-box}' +
    '.tfz-dash h2{margin:0 0 4px;font-size:18px}' +
    '.tfz-dash .tfz-dash-asof{font-size:12px;color:var(--muted);margin-bottom:16px}' +
    '.tfz-dash h3{margin:22px 0 10px;font-size:14px;color:var(--text)}' +
    '.tfz-dash-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}' +
    '.tfz-dash-card{background:var(--surface2);border:1px solid var(--border);border-radius:var(--radius);padding:12px 14px}' +
    '.tfz-dash-card .l{font-size:11px;color:var(--muted);margin-bottom:4px}' +
    '.tfz-dash-card .v{font-size:22px;font-weight:700;font-family:\'JetBrains Mono\',monospace}' +
    '.tfz-dash-card .s{font-size:11px;color:var(--muted);margin-top:4px}' +
    '.tfz-dash-wrap{overflow-x:auto;border:1px solid var(--border);border-radius:var(--radius)}' +
    '.tfz-dash table{width:100%;border-collapse:collapse;font-size:13px}' +
    '.tfz-dash th{text-align:left;padding:7px 10px;font-size:11px;font-weight:600;color:var(--muted);background:var(--surface2);border-bottom:1px solid var(--border);white-space:nowrap}' +
    '.tfz-dash td{padding:8px 10px;border-bottom:1px solid var(--border);white-space:nowrap}' +
    '.tfz-dash tr:last-child td{border-bottom:none}' +
    '.tfz-dash .r{text-align:right;font-family:\'JetBrains Mono\',monospace}' +
    '.tfz-dash .dim{color:var(--muted)}' +
    '.tfz-dash .bad{color:var(--red);font-weight:600}' +
    '.tfz-dash .warn{color:var(--orange);font-weight:600}' +
    '.tfz-dash .bar{display:inline-block;vertical-align:middle;width:70px;height:6px;margin-right:8px;border-radius:3px;background:var(--surface3);overflow:hidden}' +
    '.tfz-dash .bar>i{display:block;height:100%;background:var(--green)}' +
    '.tfz-dash details{margin-top:22px;font-size:12px;color:var(--muted)}' +
    '.tfz-dash summary{cursor:pointer;user-select:none}' +
    '.tfz-dash details p{margin:6px 0 0;line-height:1.7}' +
    '.tfz-dash tr.click{cursor:pointer}' +
    '.tfz-dash tr.click:hover td{background:var(--surface2)}' +
    '.tfz-dash .pdot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:7px;vertical-align:baseline}' +
    '.tfz-pbar{position:relative;display:inline-block;width:150px;height:8px;border-radius:4px;background:var(--surface3);vertical-align:middle;margin-right:8px}' +
    '.tfz-pbar>i{display:block;height:100%;border-radius:4px}' +
    '.tfz-pbar>b{position:absolute;top:-3px;width:2px;height:14px;margin-left:-1px;border-radius:1px;background:var(--text);opacity:.55}' +
    '.tfz-stackrow{display:flex;align-items:center;gap:12px;margin:6px 0}' +
    '.tfz-stackrow .nm{width:150px;flex:none;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.tfz-stackrow .bx{flex:1;min-width:120px}' +
    '.tfz-stackrow .st{flex:none;font-size:12px;color:var(--muted);white-space:nowrap;min-width:60px;text-align:right}' +
    '.tfz-stack{display:flex;height:14px;border-radius:4px;overflow:hidden;background:var(--surface3)}' +
    '.tfz-stack>i{display:block;height:100%}' +
    '.tfz-legend{display:flex;flex-wrap:wrap;gap:4px 14px;margin:6px 0 8px;font-size:11px;color:var(--muted)}' +
    '.tfz-legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}' +
    '.tfz-dash .note{font-size:11px;color:var(--muted);margin:2px 0 8px}' +
    '.tfz-dash label.opt{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--muted);cursor:pointer;margin:2px 0 14px}' +
    '</style>';

  function card(label, value, sub, cls) {
    return '<div class="tfz-dash-card"><div class="l">' + esc(label) + '</div>' +
           '<div class="v' + (cls ? ' ' + cls : '') + '">' + value + '</div>' +
           (sub ? '<div class="s">' + esc(sub) + '</div>' : '') + '</div>';
  }

  // ── 描画 ─────────────────────────────────────────────────
  function render(project) {
    var L = t();
    if (!isAllowed()) return '<div class="tfz-dash dim">' + esc(L.notAllowed) + '</div>';
    if (typeof TaskFlow.calcProgress !== 'function' || typeof TaskFlow.relDue !== 'function') {
      return '<div class="tfz-dash dim">' + esc(L.needApi) + '</div>';
    }
    if (!project) return '<div class="tfz-dash dim">' + esc(L.noProject) + '</div>';

    var tasks = aggTasksOf(project);
    var today = localToday();
    var cfg = getCfg();
    var head = '<h2>' + esc(L.title) + (_lang === 'en' ? ': ' : '：') + esc(project.name) + '</h2>' +
               '<div class="tfz-dash-asof">' + esc(L.asOf(fmtDate(dateStr(today)))) + '</div>';
    if (!tasks.length) return STYLE + '<div class="tfz-dash">' + head + '<div class="dim">' + esc(L.noTasks) + '</div></div>';

    var open = tasks.filter(function (tk) { return tk.status !== 'done'; });
    var prog = TaskFlow.calcProgress(tasks);
    var due = dueCounts(open);
    var estAll = 0, actAll = 0;
    tasks.forEach(function (tk) { estAll += num(tk.estimatedHours); actAll += num(tk.actualHours); });
    var useRate = estAll > 0 ? Math.round(actAll / estAll * 100) : null;

    // 1. サマリー
    var html = STYLE + '<div class="tfz-dash">' + head;
    html += '<h3>' + esc(L.secSummary) + '</h3><div class="tfz-dash-cards">';
    html += card(L.cProgress, pct(prog.rate) + '%', L.cProgressSub(prog.done, prog.total, prog.spDone, prog.spTotal) + ' / ' + L.cProgressCl(pct(prog.rateCl)));
    html += card(L.cOverdue, due.overdue, L.cOpenSuffix.replace(/^\s*/, ''), due.overdue > 0 ? 'bad' : '');
    html += card(L.cToday, due.today, L.cOpenSuffix.replace(/^\s*/, ''), due.today > 0 ? 'warn' : '');
    html += card(L.cNear, due.near, L.cOpenSuffix.replace(/^\s*/, ''), '');
    html += card(L.cSp, prog.spDone + '/' + prog.spTotal, L.cSpSub(prog.unsetCount), '');
    html += card(L.cHours, fmtH(actAll) + ' / ' + fmtH(estAll) + L.unitH, L.cHoursSub(useRate), (useRate !== null && useRate > 100) ? 'bad' : '');
    html += '</div>';

    // 2. マイルストーン別
    var groups = [];
    (project.milestones || []).slice().sort(function (a, b) {
      return String(a.endDate || '9999').localeCompare(String(b.endDate || '9999')) || String(a.name).localeCompare(String(b.name));
    }).forEach(function (m) {
      groups.push({ m: m, tasks: tasks.filter(function (tk) { return tk.milestoneId === m.id; }) });
    });
    var msIds = {};
    (project.milestones || []).forEach(function (m) { msIds[m.id] = true; });
    var noMs = tasks.filter(function (tk) { return !tk.milestoneId || !msIds[tk.milestoneId]; });
    if (noMs.length) groups.push({ m: null, tasks: noMs });

    html += '<h3>' + esc(L.secMs) + '</h3><div class="tfz-dash-wrap"><table><thead><tr>' +
            '<th>' + esc(L.thMs) + '</th><th>' + esc(L.thDue) + '</th><th>' + esc(L.thProgress) + '</th>' +
            '<th class="r">' + esc(L.thElapsed) + '</th><th class="r">' + esc(L.thOpen) + '</th>' +
            '<th class="r">' + esc(L.thOverdue) + '</th><th>' + esc(L.thJudge) + '</th></tr></thead><tbody>';
    groups.forEach(function (g) {
      var gp = TaskFlow.calcProgress(g.tasks);
      var gOpen = g.tasks.filter(function (tk) { return tk.status !== 'done'; });
      var gDue = dueCounts(gOpen);
      var el = g.m ? elapsedRate(g.m, today) : null;
      var key = g.m ? judgeMs(g.m, g.tasks, gp, today, cfg) : 'none';
      var jCls = (key === 'late' || key === 'over') ? 'bad' : key === 'warn' ? 'warn' : (key === 'ok' || key === 'done') ? '' : 'dim';
      html += '<tr><td>' + (g.m ? esc(g.m.name) : '<span class="dim">' + esc(L.msNone) + '</span>') + '</td>' +
              '<td>' + (g.m ? fmtDate(g.m.endDate) : '—') + '</td>' +
              '<td><span class="bar"><i style="width:' + pct(gp.rate) + '%"></i></span><span class="r">' + pct(gp.rate) + '%</span></td>' +
              '<td class="r">' + (el === null ? '—' : pct(el) + '%') + '</td>' +
              '<td class="r">' + gOpen.length + '</td>' +
              '<td class="r' + (gDue.overdue > 0 ? ' bad' : ' dim') + '">' + gDue.overdue + '</td>' +
              '<td class="' + jCls + '">' + esc(L.judge[key]) + '</td></tr>';
    });
    html += '</tbody></table></div>';

    // 3. メンバー別の負荷（未完了タスク）
    var rows = {}, order = [];
    function row(name) {
      if (!rows[name]) { rows[name] = { name: name, open: 0, sp: 0, est: 0, act: 0, overdue: 0, today: 0, near: 0, done: 0 }; order.push(name); }
      return rows[name];
    }
    (project.members || []).forEach(function (n) { if (n) row(n); });
    tasks.forEach(function (tk) {
      var r = row(tk.assignee || '');
      if (tk.status === 'done') { r.done++; return; }
      r.open++; r.sp += num(tk.storyPoints); r.est += num(tk.estimatedHours); r.act += num(tk.actualHours);
      var d = TaskFlow.relDue(tk);
      if (d && r[d.level] !== undefined) r[d.level]++;
    });
    var list = order.map(function (n) { return rows[n]; }).filter(function (r) { return r.name !== '' || r.open + r.done > 0; });
    list.sort(function (a, b) {
      if (a.name === '' && b.name !== '') return 1;
      if (b.name === '' && a.name !== '') return -1;
      return (b.overdue - a.overdue) || (b.open - a.open) || a.name.localeCompare(b.name);
    });
    html += '<h3>' + esc(L.secMembers) + '</h3><div class="tfz-dash-wrap"><table><thead><tr>' +
            '<th>' + esc(L.thMember) + '</th><th class="r">' + esc(L.thOpen) + '</th><th class="r">' + esc(L.thSp) + '</th>' +
            '<th class="r">' + esc(L.thEst) + '</th><th class="r">' + esc(L.thAct) + '</th>' +
            '<th class="r">' + esc(L.thOverdue) + '</th><th class="r">' + esc(L.thToday) + '</th>' +
            '<th class="r">' + esc(L.thNear) + '</th><th class="r">' + esc(L.thDone) + '</th></tr></thead><tbody>';
    list.forEach(function (r) {
      var idle = r.open === 0;
      html += '<tr><td' + (idle ? ' class="dim"' : '') + '>' + (r.name ? esc(r.name) : '<span class="dim">' + esc(L.unassigned) + '</span>') + '</td>' +
              '<td class="r' + (idle ? ' dim' : '') + '">' + r.open + '</td>' +
              '<td class="r' + (idle ? ' dim' : '') + '">' + r.sp + '</td>' +
              '<td class="r dim">' + (r.est ? fmtH(r.est) : '—') + '</td>' +
              '<td class="r' + (r.est > 0 && r.act > r.est ? ' bad' : ' dim') + '">' + (r.act ? fmtH(r.act) : '—') + '</td>' +
              '<td class="r' + (r.overdue > 0 ? ' bad' : ' dim') + '">' + r.overdue + '</td>' +
              '<td class="r' + (r.today > 0 ? ' warn' : ' dim') + '">' + r.today + '</td>' +
              '<td class="r dim">' + r.near + '</td>' +
              '<td class="r dim">' + r.done + '</td></tr>';
    });
    html += '</tbody></table></div>';

    // 数値の見方
    html += '<details><summary>' + esc(L.helpTitle) + '</summary>' +
            L.help(cfg.lateGapPt, cfg.warnGapPt).map(function (line) { return '<p>' + esc(line) + '</p>'; }).join('') +
            '</details></div>';
    return html;
  }


  // ================================================================
  //  全体（全プロジェクト横断）画面
  // ================================================================
  var OV_ID = 'tfz-dash-overview';
  var _ovEl = null;
  var _ovIncludeArchived = false;   // 画面上のチェック（画面を開いている間だけ保持）
  // 判定の悪さ（大きいほど悪い）。プロジェクトの判定は、マイルストーンの判定のうち最も悪いもの
  var SEV = { over: 5, late: 4, warn: 3, ok: 2, nodate: 1, none: 0, done: 0 };

  function safeColor(c) { return /^#[0-9a-fA-F]{3,8}$/.test(c || '') ? c : '#4f8eff'; }

  function projectJudge(p, tasks, prog, today, cfg) {
    if (!tasks.length) return 'none';
    if (prog.done >= tasks.length) return 'done';
    var worst = null;
    (p.milestones || []).forEach(function (m) {
      var mt = tasks.filter(function (tk) { return tk.milestoneId === m.id; });
      if (!mt.length) return;
      var k = judgeMs(m, mt, TaskFlow.calcProgress(mt), today, cfg);
      if (k === 'done' || k === 'none' || k === 'nodate') return;
      if (worst === null || SEV[k] > SEV[worst]) worst = k;
    });
    if (worst !== null) return worst;
    return judgeMs(p, tasks, prog, today, cfg);   // マイルストーンで判定できなければ、プロジェクトの期間で判定
  }

  function stackBar(segs) {
    var total = segs.reduce(function (a, g) { return a + g.v; }, 0);
    if (total <= 0) return '<div class="tfz-stack"></div>';
    return '<div class="tfz-stack">' + segs.filter(function (g) { return g.v > 0; }).map(function (g) {
      return '<i style="width:' + (g.v / total * 100) + '%;background:' + g.color + '" title="' + esc(g.title) + '"></i>';
    }).join('') + '</div>';
  }
  function legend(items) {
    return '<div class="tfz-legend">' + items.map(function (it) {
      return '<span><i style="background:' + it.color + '"></i>' + esc(it.label) + '</span>';
    }).join('') + '</div>';
  }

  function renderOverview() {
    var L = t();
    if (!_ovEl) return;
    if (!isAllowed()) { _ovEl.innerHTML = '<div class="tfz-dash dim">' + esc(L.notAllowed) + '</div>'; return; }
    if (typeof TaskFlow.calcProgress !== 'function' || typeof TaskFlow.relDue !== 'function') {
      _ovEl.innerHTML = '<div class="tfz-dash dim">' + esc(L.needApi) + '</div>'; return;
    }
    var today = localToday();
    var cfg = getCfg();
    var all = TaskFlow.getProjects();
    var archivedCount = all.filter(function (p) { return p.archived; }).length;
    var projects = all.filter(function (p) { return _ovIncludeArchived || !p.archived; });

    var html = STYLE + '<div class="tfz-dash"><h2>' + esc(L.ovTitle) + '</h2>' +
               '<div class="tfz-dash-asof">' + esc(L.asOf(fmtDate(dateStr(today)))) + '</div>';
    if (archivedCount > 0) {
      html += '<label class="opt"><input type="checkbox" id="tfz-dash-arch"' + (_ovIncludeArchived ? ' checked' : '') + '> ' + esc(L.ovArchived(archivedCount)) + '</label>';
    }
    if (!projects.length) { _ovEl.innerHTML = html + '<div class="dim">' + esc(L.ovEmpty) + '</div></div>'; bindOv(); return; }

    // プロジェクトごとの集計
    var rows = projects.map(function (p) {
      var tasks = aggTasksOf(p);
      var open = tasks.filter(function (tk) { return tk.status !== 'done'; });
      var prog = TaskFlow.calcProgress(tasks);
      var due = dueCounts(open);
      return {
        p: p, tasks: tasks, open: open, prog: prog, due: due,
        later: Math.max(0, open.length - due.overdue - due.today - due.near),
        elapsed: elapsedRate(p, today),
        judge: projectJudge(p, tasks, prog, today, cfg),
      };
    });
    var allTasks = [];
    rows.forEach(function (r) { allTasks = allTasks.concat(r.tasks); });
    var allProg = TaskFlow.calcProgress(allTasks);
    var sum = { overdue: 0, today: 0, near: 0, behind: 0, noAssignee: 0 };
    rows.forEach(function (r) {
      sum.overdue += r.due.overdue; sum.today += r.due.today; sum.near += r.due.near;
      if (r.judge === 'late' || r.judge === 'over') sum.behind++;
      r.open.forEach(function (tk) { if (!tk.assignee) sum.noAssignee++; });
    });

    // サマリー
    html += '<div class="tfz-dash-cards">';
    html += card(L.cAllProgress, pct(allProg.rate) + '%', L.cProgressSub(allProg.done, allProg.total, allProg.spDone, allProg.spTotal), '');
    html += card(L.cProjects, rows.length, '', '');
    html += card(L.cBehind, sum.behind, sum.behind > 0 ? '' : '', sum.behind > 0 ? 'bad' : '');
    html += card(L.cOverdue, sum.overdue, '', sum.overdue > 0 ? 'bad' : '');
    html += card(L.cToday, sum.today, '', sum.today > 0 ? 'warn' : '');
    html += card(L.cNear, sum.near, '', '');
    html += card(L.cUnassigned, sum.noAssignee, '', sum.noAssignee > 0 ? 'warn' : '');
    html += '</div>';

    // 1. プロジェクト別（悪い順）
    var sorted = rows.slice().sort(function (a, b) {
      return (SEV[b.judge] - SEV[a.judge]) || (b.due.overdue - a.due.overdue) || String(a.p.name).localeCompare(String(b.p.name));
    });
    html += '<h3>' + esc(L.ovSecProj) + '</h3><div class="note">' + esc(L.ovHint) + '／' + esc(L.elapsedMark) + '</div>' +
            '<div class="tfz-dash-wrap"><table><thead><tr><th>' + esc(L.thProject) + '</th><th>' + esc(L.thProgress) + '</th>' +
            '<th class="r">' + esc(L.thElapsed) + '</th><th class="r">' + esc(L.thTasks) + '</th><th class="r">' + esc(L.thOpen) + '</th>' +
            '<th class="r">' + esc(L.thOverdue) + '</th><th>' + esc(L.thJudge) + '</th></tr></thead><tbody>';
    sorted.forEach(function (r) {
      var p = r.p, key = r.judge;
      var jCls = (key === 'late' || key === 'over') ? 'bad' : key === 'warn' ? 'warn' : (key === 'ok' || key === 'done') ? '' : 'dim';
      var fill = (key === 'late' || key === 'over') ? 'var(--red)' : key === 'warn' ? 'var(--orange)' : 'var(--green)';
      var mark = r.elapsed === null ? '' : '<b style="left:' + pct(r.elapsed) + '%"></b>';
      html += '<tr class="click" data-pid="' + esc(p.id) + '"><td><span class="pdot" style="background:' + safeColor(p.color) + '"></span>' + esc(p.name) + (p.archived ? ' <span class="dim">✔</span>' : '') + '</td>' +
              '<td><span class="tfz-pbar"><i style="width:' + pct(r.prog.rate) + '%;background:' + fill + '"></i>' + mark + '</span><span class="r">' + pct(r.prog.rate) + '%</span></td>' +
              '<td class="r">' + (r.elapsed === null ? '—' : pct(r.elapsed) + '%') + '</td>' +
              '<td class="r">' + r.tasks.length + '</td>' +
              '<td class="r">' + r.open.length + '</td>' +
              '<td class="r' + (r.due.overdue > 0 ? ' bad' : ' dim') + '">' + r.due.overdue + '</td>' +
              '<td class="' + jCls + '">' + esc(L.judge[key]) + '</td></tr>';
    });
    html += '</tbody></table></div>';

    // 2. 期限の状況（積み上げ横棒）
    var C = { done: 'var(--green)', later: 'color-mix(in srgb, var(--muted) 45%, transparent)', near: 'var(--yellow)', today: 'var(--orange)', overdue: 'var(--red)' };
    html += '<h3>' + esc(L.ovSecDue) + '</h3>' + legend([
      { color: C.overdue, label: L.lgOverdue }, { color: C.today, label: L.lgToday }, { color: C.near, label: L.lgNear },
      { color: C.later, label: L.lgLater }, { color: C.done, label: L.lgDone } ]);
    sorted.forEach(function (r) {
      var segs = [
        { v: r.due.overdue, color: C.overdue, title: L.segTitle(L.lgOverdue, r.due.overdue) },
        { v: r.due.today,   color: C.today,   title: L.segTitle(L.lgToday, r.due.today) },
        { v: r.due.near,    color: C.near,    title: L.segTitle(L.lgNear, r.due.near) },
        { v: r.later,       color: C.later,   title: L.segTitle(L.lgLater, r.later) },
        { v: r.prog.done,   color: C.done,    title: L.segTitle(L.lgDone, r.prog.done) },
      ];
      html += '<div class="tfz-stackrow"><div class="nm"><span class="pdot" style="background:' + safeColor(r.p.color) + '"></span>' + esc(r.p.name) + '</div>' +
              '<div class="bx">' + stackBar(segs) + '</div><div class="st">' + r.tasks.length + '</div></div>';
    });

    // 3. メンバー別の負荷（プロジェクト横断・積み上げ横棒）
    var mem = {}, memOrder = [], usedProj = {};
    rows.forEach(function (r) {
      var avg = r.prog.avgSp;
      r.open.forEach(function (tk) {
        var name = tk.assignee || '';
        var m = mem[name];
        if (!m) { m = mem[name] = { name: name, open: 0, sp: 0, over: 0, total: 0, by: {} }; memOrder.push(name); }
        var sp = num(tk.storyPoints), w = sp > 0 ? sp : avg;
        m.open++; m.sp += sp; m.total += w; m.by[r.p.id] = (m.by[r.p.id] || 0) + w;
        usedProj[r.p.id] = true;
        var d = TaskFlow.relDue(tk);
        if (d && d.level === 'overdue') m.over++;
      });
    });
    var mlist = memOrder.map(function (n) { return mem[n]; }).sort(function (a, b) {
      if (a.name === '' && b.name !== '') return 1;
      if (b.name === '' && a.name !== '') return -1;
      return (b.total - a.total) || a.name.localeCompare(b.name);
    });
    html += '<h3>' + esc(L.ovSecMembers) + '</h3>';
    if (!mlist.length) { html += '<div class="dim">—</div>'; }
    else {
      var maxTotal = mlist.reduce(function (a, m) { return Math.max(a, m.total); }, 0) || 1;
      html += legend(rows.filter(function (r) { return usedProj[r.p.id]; }).map(function (r) { return { color: safeColor(r.p.color), label: r.p.name }; }));
      html += '<div class="note">' + esc(L.memberNote) + '</div>';
      mlist.forEach(function (m) {
        var segs = rows.map(function (r) {
          return { v: m.by[r.p.id] || 0, color: safeColor(r.p.color), title: r.p.name };
        });
        html += '<div class="tfz-stackrow"><div class="nm">' + (m.name ? esc(m.name) : '<span class="dim">' + esc(L.unassigned) + '</span>') + '</div>' +
                '<div class="bx"><div style="width:' + Math.max(2, m.total / maxTotal * 100) + '%">' + stackBar(segs) + '</div></div>' +
                '<div class="st' + (m.over > 0 ? ' bad' : '') + '">' + esc(L.memberStat(m.open, m.sp, m.over)) + '</div></div>';
      });
    }

    html += '<details><summary>' + esc(L.helpTitle) + '</summary>' +
            L.helpOv.concat(L.help(cfg.lateGapPt, cfg.warnGapPt).slice(2, 3)).map(function (line) { return '<p>' + esc(line) + '</p>'; }).join('') +
            '</details></div>';
    _ovEl.innerHTML = html;
    bindOv();
  }

  function bindOv() {
    var cb = document.getElementById('tfz-dash-arch');
    if (cb) cb.addEventListener('change', function () { _ovIncludeArchived = cb.checked; renderOverview(); });
  }

  // 行クリック → そのプロジェクトのダッシュボードタブを開く
  function openProjectDash(pid) {
    var p = TaskFlow.getProject(pid);
    if (!p) return;
    if (typeof window.openProject === 'function') {
      window.openProject(pid);
    } else {
      // 後方互換: openProject が見つからない場合は、期限切れバッジと同じ手順で切り替える
      TaskFlow.getState().currentProjectId = pid;
      var ids = { 'ph-title': p.name, 'ph-desc': p.description || '', 'ph-project-num': p.number ? 'P' + p.number : '' };
      Object.keys(ids).forEach(function (id) { var el = document.getElementById(id); if (el) el.textContent = ids[id]; });
      var badge = document.getElementById('ph-color-badge');
      if (badge) badge.style.background = p.color || '#4f8eff';
      TaskFlow.hideAllViews();
      var detail = document.getElementById('project-detail');
      if (detail) detail.style.display = 'flex';
      TaskFlow.renderSidebar();
    }
    TaskFlow.switchView(VIEW_ID);
  }

  function openOverview() {
    if (!_ovEl) return;
    TaskFlow.getState().currentProjectId = null;   // 設定画面を開くときと同じく、プロジェクト選択を外す
    renderOverview();
    TaskFlow.switchToPluginView(_ovEl);
    TaskFlow.renderSidebar();
  }

  function refreshOverviewIfVisible() {
    if (_ovEl && _ovEl.style.display !== 'none' && _ovEl.style.display !== '') renderOverview();
  }

  // ── 初期化（重複防止つき） ───────────────────────────────
  var _initialized = false;
  function init() {
    if (_initialized) return;
    _initialized = true;
    TaskFlow.addViewTab({ id: VIEW_ID, label: t().tab, render: render });

    // 全体画面：本体のビューと同じ親（#main）に置く
    var main = document.getElementById('main');
    if (main && typeof TaskFlow.switchToPluginView === 'function' && typeof TaskFlow.addSidebarItem === 'function') {
      _ovEl = document.createElement('div');
      _ovEl.id = OV_ID;
      _ovEl.style.cssText = 'display:none;flex:1;min-height:0;overflow-y:auto';
      _ovEl.addEventListener('click', function (e) {
        var row = e.target.closest ? e.target.closest('[data-pid]') : null;
        if (row) openProjectDash(row.getAttribute('data-pid'));
      });
      main.appendChild(_ovEl);
      TaskFlow.addSidebarItem({ id: 'dashboard-all', icon: '📈', label: t().sidebar, onclick: openOverview });
      ['task-save', 'task-create', 'task-delete'].forEach(function (ev) { TaskFlow.on(ev, refreshOverviewIfVisible); });
    }
  }

  if (window.TaskFlow) { TaskFlow.on('ready', init); }
  document.addEventListener('taskflow-ready', init);

  console.log('[plugin_dashboard] loaded v1.1.0');
})();
