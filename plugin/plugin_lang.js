// ================================================================
//  plugin_lang.js  - TaskFlow 言語切り替えプラグイン
//  taskflow.html と同じフォルダに置くと自動で読み込まれます
// ================================================================

(function () {
  'use strict';

  // ── プラグインメタ情報を登録（設定画面「プラグイン」ペインに表示） ──
  if (typeof TaskFlow !== 'undefined' && typeof TaskFlow.registerPlugin === 'function') {
    TaskFlow.registerPlugin({
      id:          'lang',
      name:        '言語切り替え / Language Switch',
      description: 'UIを日本語／英語で切り替えます。' +
                   'ヘッダーの「🌐 English」ボタンで即時切り替え可能（ページリロード）。' +
                   '他のプラグインよりも先に読み込んでください。',
      version:     '1.3.38',
    });
  }

  const STORAGE_KEY = 'taskflow_lang';

  // ── 英語月名 ─────────────────────────────────────────────
  const MONTHS_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  // ── 翻訳辞書（完全一致） ──────────────────────────────────
  const DICT = {
    // ── ガントの簡易編集モード（v1.5.5） ─────────────────────
    'フィルター':                         'Filters',
    '表示範囲':                           'View range',
    'フィルターを開閉':                   'Show / hide filters',
    '表示範囲の設定を開閉':               'Show / hide view range options',
    '✏️ 簡易編集':                        '✏️ Quick edit',
    'Excelのように、タスクやマイルストーンを素早く追加・編集します': 'Quickly add and edit tasks and milestones, spreadsheet-style',
    '＋ マイルストーン':                  '+ Milestone',
    '＋ タスク':                          '+ Task',
    '行を追加':                           'Add row',
    '子にする':                           'Make child',
    '子を戻す':                           'Un-child',
    'マイルストーンを追加':               'Add milestone',
    '名前の先頭でマイルストーン':         'at start of name = milestone',
    '並べ替え':                           'Reorder',
    '行を削除':                           'Delete row',
    '入力を取り消す':                     'Cancel input',
    '開始':                               'Start',
    '終了':                               'End',
    '担当':                               'Assignee',
    'この行を削除':                       'Delete this row',
    '詳細を開く':                         'Open details',
    'タスク名を入力（#でマイルストーン）': 'Task name (# for milestone)',
    'マイルストーン名を入力':             'Milestone name',
    '日付を読み取れません（例: 12/15、1215、2026-12-15）': 'Cannot read the date (e.g. 12/15, 1215, 2026-12-15)',
    '直前にタスクがないため、子にできません': 'No task above to make this a child of',
    '直前に、親になれるタスクがありません': 'No task above can be the parent',
    '子タスクの並びは番号順です。順番を変えるときは、親子を戻してから移動してください': 'Child tasks are ordered by number. To reorder, un-child the task first, then move it',
    // ── カンバン「親でまとめる」（v1.5.4） ───────────────────
    '🗂 親でまとめる':                    '🗂 Group by parent',
    '親タスクごとの横レーンにまとめて表示します': 'Show tasks in one lane per parent task',
    'すべて展開':                         'Expand all',
    'すべて折りたたむ':                   'Collapse all',
    '親なし':                             'No parent',
    '親タスクの詳細を開く':               'Open the parent task',
    '親タスクのステータス':               'Parent task status',
    '薄い色は、未完了の子タスクのチェック済み分です': 'The lighter part is the checked items of unfinished child tasks',
    'SP 未設定':                          'SP not set',
    'ストーリーポイントを変更':           'Change story points',
    '子タスクの完了数':                   'Child tasks done',
    '子タスクの進捗（SP加重）':           'Child task progress (SP-weighted)',
    // ── 親子タスク（v1.5.0） ─────────────────────────────────
    '親子タスク':                         'Parent / Child Tasks',
    '🔗 親子タスク':                      '🔗 Parent / Child Tasks',
    'クリックで親子タスクの開閉':         'Click to expand/collapse parent / child tasks',
    '親子タスクの構成':                   'Task family',
    '既存メンバーから選ぶ（クリックで追加／解除）': 'Pick from existing members (click to add / remove)',
    '担当・期限・SPが要る粒度は子タスク／それ以外はチェックリスト': 'Use child tasks when you need an owner, due date or SP; otherwise use the checklist',
    '親タスク':                           'Parent task',
    '子タスク':                           'Child tasks',
    '解除':                               'Remove',
    '＋ 親タスクを設定':                  '+ Set parent task',
    '＋ 子タスクを追加':                  '+ Add child task',
    '既存のタスクを子にする':             'Make an existing task a child',
    '子タスクのタイトル... (Enterで追加)': 'Child task title... (Enter to add)',
    '番号またはタイトルで検索...':        'Search by number or title...',
    '候補がありません':                   'No candidates',
    '親を完了にする':                     'Complete parent',
    '子はすべて完了しています。親も完了にしますか？': 'All child tasks are done. Mark the parent as done too?',
    '見つかりません（親なしとして扱っています）': 'Not found (treated as having no parent)',
    '親タスク自身のSP・見積・実績は、進捗率・SP合計・工数合計などの集計に含まれません（子タスクの合計で数えます）。': "The parent task's own SP, estimate and actual hours are not included in progress, SP totals or hours totals (child tasks are counted instead).",
    '親（表示条件外）':                   'Parent (outside filter)',
    '子タスクだけが表示条件に合うため、親を参考として表示しています': 'Shown for reference: only its child tasks match the current filter',
    '子タスクを開閉':                     'Collapse / expand child tasks',
    '完了／未完了を切り替え':             'Toggle done / not done',
    '親タスクのSP・工数は集計に含まれません（子タスクの合計で数えます）': "A parent task's SP and hours are not included in totals (child tasks are counted instead)",
    '子タスクのマイルストーンは、親タスクと同じに固定されています（親のマイルストーンを変えると追随します）': "A child task's milestone is fixed to its parent's (it follows when the parent's milestone changes)",
    '親子関係を設定しました':             'Parent/child relation set',
    '親タスクを解除しました':             'Parent task removed',
    '子タスクのタイトルを入力してください': 'Enter a title for the child task',
    '子タスクには子を追加できません（親子は1段までです）': 'A child task cannot have children (only one level is supported)',
    '自分自身は親にできません':           'A task cannot be its own parent',
    '自分の子孫は親にできません（循環になります）': "A task's descendant cannot be its parent (it would create a loop)",
    '子タスクを持つタスクは、他のタスクの子にできません（親子は1段までです）': 'A task that has child tasks cannot become a child (only one level is supported)',
    '子タスクは親にできません（親子は1段までです）': 'A child task cannot become a parent (only one level is supported)',
    '対象のタスクが見つかりません':       'Task not found',
    '変更が保存されていません。別のタスクを開きますか？': 'Unsaved changes. Open another task?',
    '子タスクを持つ親タスクは、集計に含めず子タスクで数えます（二重に数えないため）。': 'Parent tasks that have child tasks are not counted in totals; their child tasks are counted instead (to avoid double counting).',
    '親タスクが削除されたため、親なしになりました': 'The parent task was deleted; this task now has no parent',
    // ── ヘッダー / 起動画面 ─────────────────────────────────
    'プロジェクト管理システム':           'Project Management',
    '☀️ ライト':                          '☀️ Light',
    '🌙 ダーク':                          '🌙 Dark',
    '💾 保存':                            '💾 Save',
    'File System Access API が使用できません': 'File System Access API is not supported',
    'このシステムは':                     'This app requires',
    'または':                             'or',
    '↩ 開く':                            '↩ Open',
    '✨ 新規作成':                        '✨ New File',
    '新規作成':                           'New File',
    '✅ アクセス許可あり':                '✅ Access granted',
    '🔑 許可が必要':                      '🔑 Permission required',
    '↩ すぐに開く':                      '↩ Open Now',
    '別のファイルを開く':                 'Open Another File',
    '📂 フォルダ変更':                    '📂 Change Folder',
    '📂 別のフォルダを開く':              '📂 Open Another Folder',
    'データフォルダを選択':               'Select Data Folder',
    '以降の変更はプロジェクト単位で自動保存されます。': 'Changes are auto-saved per project.',
    '🔄 更新':                            '🔄 Refresh',
    '読み込み中...':                      'Loading...',
    'フォルダ履歴':                       'Folder History',
    '📁 フォルダ履歴':                    '📁 Folder History',
    'すべて削除':                         'Clear All',
    '履歴がありません':                   'No history',
    'をご使用ください。':                 'Please use Chrome or Edge.',

    // ── サイドバー ──────────────────────────────────────────
    'ナビゲーション':                     'Navigation',
    'すべてのプロジェクト':               'All Projects',
    'プロジェクト一覧':                   'Project List',
    '進行中のプロジェクトがありません':   'No active projects',
    'マイタスク':                         'My Tasks',
    '👤 マイタスク':                      '👤 My Tasks',
    '名前が未設定です。クリックして設定してください': 'Name not set. Click to set it',

    // ── マイタスクビュー ────────────────────────────────────
    '自分への通知・担当タスクを一覧表示': 'View mentions and assigned tasks',
    '自分:':                              'Me:',
    // ── ヘッダー右上のアカウントメニュー（v1.1.25）──
    '名前を選択':                         'Select name',
    'アカウント（自分の名前）を切り替え': 'Switch account (your name)',
    'アカウントを切り替え':               'Switch account',
    '選択できるメンバーがいません':       'No members to select',
    '名前を変更':                         'Rename',
    '未設定にする':                       'Clear selection',
    'アカウントを未設定にしました':       'Account cleared',
    // ── プロジェクト別実績ツリー（v1.1.25）──
    '▼ すべて展開':                       '▼ Expand All',
    '🏁 （マイルストーン未設定）':        '🏁 (No milestone)',
    '（マイルストーン未設定）':           '(No milestone)',
    '-- 選択してください --':             '-- Select --',
    '💬 メンション':                      '💬 Mentions',
    '📋 担当タスク':                      '📋 Assigned Tasks',
    '📊 アクティビティ':                  '📊 Activity',
    '自分の名前が設定されていません':     'Your name is not set',
    '画面右上のアカウントボタンから名前を選択してください。設定すると、担当タスクやメンションの一覧に加えて、コメント投稿時の投稿者名も自動で入力されるようになります。':
      'Select your name from the account button at the top right. Once set, it will show up in your assigned tasks and mentions, and will be filled in automatically as the author name when posting comments.',

    // ── いいね・ブックマークタブ ─────────────────────────────
    // タブボタン（getLikeIcon() の結果が先頭に付く動的文字列はregexで対応）
    'いいね':                             'Likes',
    'ブックマーク':                       'Bookmark',
    // サマリーバー
    '受け取った':                         'Received',
    'いいねした':                         'Liked',
    '全期間':                             'All time',
    // フィルタ
    '全プロジェクト':                     'All Projects',
    // リスト空状態
    'ブックマーク済み（クリックで解除）': 'Bookmarked (click to remove)',
    // ツールチップ
    'マイタスクで自分の名前を設定してください': 'Set your name in My Tasks first',

    'プロジェクト: 全て':                  'Project: All',
    '完了以外':                           'Excluding Done',
    'プロジェクト別実績':                 'Project Performance',
    '⏱ プロジェクト別実績':               '⏱ Project Performance',

    // ── アクティビティタブ（統計カード）────────────────────
    '過去1年のアクティビティ':            'Activities (past year)',
    'アクティブ日数':                     'Active Days',
    '現在の連続日数':                     'Current Streak',
    '最長連続日数':                       'Longest Streak',
    'この日のアクティビティはありません': 'No activity for this day',
    '時刻不明のアクティビティ':           'Activities with unknown time',
    '▲ すべて折りたたむ':                 '▲ Collapse All',
    'セルをクリックして日付ごとの詳細を表示': 'Click a cell to view daily details',
    '◀ 前日':                             '◀ Prev day',
    '翌日 ▶':                             'Next day ▶',
    '前日のアクティビティを表示':         'Show the previous day\'s activity',
    '翌日のアクティビティを表示':         'Show the next day\'s activity',
    '今日より先には進めません':           'Cannot go past today',
    'スマホ連携': 'Mobile Sync',
    '📱 スマホ連携': '📱 Mobile Sync',
    // ── 設定 → 添付ファイル（v1.2.2）──
    '📎 添付ファイル': '📎 Attachments',
    '🔍 スキャン': '🔍 Scan',
    'スキャン中…': 'Scanning…',
    'タスク・コメント・Wikiから参照されている添付ファイルと、どこからも参照されていないファイルを調べます。': 'Checks which attachments are referenced from tasks, comments and the Wiki, and which are not referenced anywhere.',
    'スキャンすると結果が表示されます': 'Run a scan to see the results',
    '🗑 孤立ファイル': '🗑 Unreferenced Files',
    '🔗 リンク切れ参照': '🔗 Broken References',
    '✅ 使用中のファイル': '✅ Files in Use',
    '♻️ ゴミ箱': '♻️ Trash',
    'データに不正な形式のIDまたはキーが含まれていたため、無効化しました': 'Invalid IDs or keys found in the data were neutralized',
    'どこからも参照されていないファイルです。ゴミ箱へ移動しても、あとから元に戻せます。': 'Files that are not referenced anywhere. Even if moved to the trash, they can be restored later.',
    '本文に添付リンクがあるのに、ファイルが見つからないものです。参照元をクリックして、内容を修正してください。': 'Attachment links in the text whose file cannot be found. Click the source to fix its content.',
    'files/_trash フォルダに入っています。不要なら「ゴミ箱を空にする」で完全に削除します（エクスプローラーから _trash フォルダを削除してもかまいません）。': 'Stored in the files/_trash folder. If not needed, use "Empty Trash" to delete them permanently (you can also delete the _trash folder from your file explorer).',
    '孤立ファイルはありません': 'No unreferenced files',
    'リンク切れ参照はありません': 'No broken references',
    '使用中の添付ファイルはありません': 'No attachments in use',
    'ゴミ箱は空です': 'The trash is empty',
    'すべて選択': 'Select All',
    'すべて解除': 'Deselect All',
    '🧹 ゴミ箱を空にする': '🧹 Empty Trash',
    '参照先ファイル：': 'Missing file:',
    '⚠️ 一部のプロジェクトファイルを読み込めなかったため、孤立ファイルの判定が不確実です。もう一度スキャンしてください。（この状態ではゴミ箱へ移動できません）': '⚠️ Some project files could not be read, so the unreferenced-file check is unreliable. Please scan again. (Moving to the trash is disabled in this state.)',
    'ゴミ箱を空にしました': 'Trash emptied',
    'プロジェクトファイルを読み込めなかったため、移動を中止しました。もう一度スキャンしてください': 'Move cancelled because project files could not be read. Please scan again',
    'プロジェクトが読み込まれていません': 'No projects are loaded',
    'スマホのブラウザとデータをやり取りします。フォルダの共有は不要で、Teamsなどでファイルを送り合います。': 'Exchange data with the mobile browser. No shared folder is needed — just send files back and forth, e.g. via Teams.',
    '選んだプロジェクトを1つのファイルにまとめます。スマホ版の「パッケージを取り込む」で開いてください。': 'Bundles the selected projects into one file. Open it with "Import package" on the mobile version.',
    'スマホの「変更を書き出し」で作ったファイルを開きます。PC側の変更と食い違う項目だけ、競合として確認します。': 'Opens the file created with "Export changes" on the phone. Only items that differ from changes made on the PC are shown as conflicts.',
    'スマホ用に書き出し…': 'Export for Mobile…',
    'スマホの変更を取り込み…': 'Import Mobile Changes…',
    'スマホ用に書き出し': 'Export for Mobile',
    'スマホの変更を取り込み': 'Import Mobile Changes',
    'スマホで使うデータを1つのファイルにまとめます': 'Bundle your data into one file for the mobile app',
    'スマホで書き出した変更ファイルを取り込みます': 'Import the change file exported from the mobile app',
    '📤 スマホ用パッケージを書き出し': '📤 Export Package for Mobile',
    'ダウンロード': 'Download',
    '（完了）': '(Completed)',
    'プロジェクトを選んでください': 'Please select a project',
    'クリックで詳細表示':                 'Click for details',
    '少ない':                             'Less',
    '多い':                               'More',
    '今年':                               'This Year',
    '前の年':                             'Previous year',
    '次の年':                             'Next year',

    // ── バーンダウン（マイルストーン警告）──────────────────
    '⚠️ マイルストーンに期間が設定されていないため、プロジェクト全体の期間で表示しています':
      '⚠️ No date range set for this milestone — showing the full project period instead.',

    // ── 月名（ヒートマップ・短形式）───────────────────────
    '1月':  'Jan',  '2月':  'Feb',  '3月':  'Mar',  '4月':  'Apr',
    '5月':  'May',  '6月':  'Jun',  '7月':  'Jul',  '8月':  'Aug',
    '9月':  'Sep',  '10月': 'Oct',  '11月': 'Nov',  '12月': 'Dec',

    // ── プロジェクト一覧 ────────────────────────────────────
    '＋ 新規プロジェクト':               '＋ New Project',
    '並び順: 番号':                       'Sort: Number',
    '並び順: 名前':                       'Sort: Name',
    '並び順: 作成日':                     'Sort: Date',
    '並び順: 進捗率':                     'Sort: Progress',
    'プロジェクトがありません':           'No projects yet',
    '「＋ 新規プロジェクト」から始めましょう': 'Click "＋ New Project" to get started',
    'プロジェクト':                       'Project',
    '📦 完了':                            '📦 Archive',
    '完了済みプロジェクト':               'Archived Projects',
    '♻️ 未完了に戻す':                    '♻️ Unarchive',
    '未完了に戻す':                       'Unarchive',
    '完了にする':                         'Archive',
    'プラグイン':                         'Plugins',
    'プラグインを展開':                   'Expand plugins',
    'プラグインを1行に収納':              'Collapse plugins to one row',

    // ── プロジェクトヘッダー / フィルター ────────────────────
    '＋ タスク追加':                      '＋ Add Task',
    '🏁 マイルストーン':                  '🏁 Milestones',
    'フィルター:':                        'Filter:',
    'フィルターを初期化':                'Reset filters',
    'マイルストーン: 全て':               'Milestone: All',
    '担当者: 全員':                       'Assignee: All',
    'ラベル: 全て':                       'Label: All',
    '期限: 全て':                         'Due: All',
    '開始前':                             'Not Started',
    '期間内（開始後〜期限内）':            'In Progress',
    '期限切れ':                           'Overdue',
    '期限なし':                           'No Due Date',
    '🔍 タイトル検索...':                '🔍 Search title...',
    '🔍 プロジェクト名で検索...':         '🔍 Search projects...',

    // ── ビュータブ ──────────────────────────────────────────
    '☰ リスト':                          '☰ List',
    '📋 カンバン':                        '📋 Kanban',
    '📉 バーンダウン':                   '📉 Burndown',
    '📊 ガント':                          '📊 Gantt',
    '📖 Wiki':                            '📖 Wiki',

    // ── リストビュー ────────────────────────────────────────
    '未完了':                             'Open',
    '完了':                               'Done',
    '全て':                               'All',
    'すべて':                             'All',
    'タイトル':                           'Title',
    'ステータス':                         'Status',
    '担当者':                             'Assignee',
    '開始日':                             'Start',
    '期限':                               'Due',
    'ポイントの目安': 'Point guide',
    '＋ 新規追加': '+ New',
    'マイルストーン名': 'Milestone name',
    '取消': 'Cancel',
    'すぐ終わる定型作業': 'Quick routine work',
    '半日弱': 'Just under half a day',
    '半日〜1日（基準）': 'Half a day to 1 day (baseline)',
    '2〜3日、または少し不確実な要素あり': '2-3 days, or some uncertainty',
    '1週間近く、または不確実性が高い': 'Nearly a week, or high uncertainty',
    '大きすぎるサイン。子タスクに分割した方がいい': 'Too big. Split into child tasks',
    '未割り当て':                         'Unassigned',
    'タスクはありません':                 'No tasks',
    'タスクなし':                         'No tasks',
    'チェックリスト':                     'Checklist',
    '📋 コピー':                          '📋 Copy',
    'チェックリストをMarkdown形式でコピー': 'Copy checklist as Markdown',
    '項目なし':                           'No items',
    'チェックリストをコピーしてください:': 'Please copy this checklist:',
    '見積(h)':                           'Est.(h)',
    '実績(h)':                           'Actual(h)',
    '優先度':                             'Priority',
    '高':                                 'High',
    '低':                                 'Low',
    '優先度: 高':                         'Priority: High',
    '優先度: 低':                         'Priority: Low',

    // ── カンバン ────────────────────────────────────────────
    '進行中':                             'In Progress',
    'レビュー':                           'Review',
    'タスクを取り込む': 'Import tasks',
    '📋 AI用の指示文をコピー': '📋 Copy AI prompt',
    'AIが作ったJSON': 'AI-generated JSON',
    'AI用の指示文（メンバー名・ラベル・マイルストーン名を含みます）': 'AI prompt (includes member, label and milestone names)',
    '追加する': 'Add',
    '指示文をコピーしました': 'Prompt copied',
    '＋ タスクを追加':                    '＋ Add Task',

    // ── バーンダウン ────────────────────────────────────────
    'バーンダウンチャート（ストーリーポイント）': 'Burndown Chart (Story Points)',
    '残SP':                               'Remaining SP',
    '完了SP':                             'Done SP',
    '総SP':                               'Total SP',
    '進捗率':                             'Progress',
    '完了塗り':                           'Done Fill',

    // ── ガント ──────────────────────────────────────────────
    '表示範囲:':                          'Range:',
    '1ヶ月':                             '1 Month',
    '3ヶ月':                             '3 Months',
    '6ヶ月':                             '6 Months',
    '1年':                               '1 Year',
    '今日から':                           'From Today',
    'プロジェクト全期間':                 'Full Project',
    'プロジェクト開始から':               'From Start',
    'タスク表示':                         'Show Tasks',
    'タスク表示：すべて':                 'Tasks: All',
    'タスク表示：未完了のみ':             'Tasks: Incomplete only',
    'タスク表示：なし':                   'Tasks: None',
    'タスク横：担当者':                   'Task label: Assignee',
    'タスク横：SP':                       'Task label: SP',
    '未アサイン':                         'Unassigned',
    'イナズマ線':                         'Progress Line',
    'イナズマ線：なし':                   'Progress Line: Off',
    'イナズマ線：マイルストーン':         'Progress Line: Milestone',
    'イナズマ線：タスク':                 'Progress Line: Task',
    '今日へ':                             'Go to Today',
    'マイルストーン / タスク':            'Milestone / Task',
    'イナズマ線（実績進捗）':             'Progress Line',
    'イナズマ線（マイルストーン）':       'Progress Line (Milestone)',
    'イナズマ線（タスク）':               'Progress Line (Task)',
    '今日線':                             'Today Line',
    'タスクバー':                         'Task Bar',
    '完了日':                             'Completion',
    'タスク進捗詳細':                     'Task Progress',
    'マイルストーンはありません':         'No milestones',
    '今日':                               'Today',

    // ── Wiki ────────────────────────────────────────────────
    'Wikiがまだありません':               'No wiki content yet',
    '「✏️ 編集」をクリックして記述を始めましょう': 'Click "✏️ Edit" to start writing',
    '目次':                               'Table of Contents',
    '見出しがありません':                 'No headings',
    '✏️ 編集':                           '✏️ Edit',
    '👁 プレビュー':                      '👁 Preview',

    // ── タスク詳細パネル ────────────────────────────────────
    '🖨 印刷': '🖨 Print',
    'このタスクの全体を印刷（PDF保存）': 'Print the whole task (save as PDF)',
    '復活': 'Restore',
    'コメントを復活しました': 'Comment restored',
    '右上のアカウント名で投稿します': 'Posts under the account name at the top right',
    'アカウント未設定': 'No account set',
    '前の画像 (←)': 'Previous image (←)',
    '次の画像 (→)': 'Next image (→)',
    'このコメントを削除しますか？\n後から復活できます。工数が登録されている場合は合計から減算されます。': 'Delete this comment?\nYou can restore it later. Logged hours will be deducted.',
    '投稿者名が設定されていません。\n「名無し」として投稿しますか？\n\nキャンセルすると投稿を中止します。画面右上のアカウントから名前を設定できます。': 'No author name is set.\nPost as \"名無し\" (anonymous)?\n\nCancel to stop posting. You can set your name from the account menu at the top right.',
    '画面右上のアカウントから名前を設定してください': 'Set your name from the account menu at the top right',
    '⚠️ このプロジェクトは新しい版で保存されています。閲覧のみのため変更は保存されません。TaskFlowZeroを更新してください': '⚠️ This project was saved by a newer version. It is view-only and changes are not saved. Please update TaskFlowZero',
    '🔗 URLコピー':                       '🔗 Copy URL',
    '📄 参照作成':                        '📄 Create Reference',
    'このタスクの内容を引き継いで新規タスクを作成': 'Create a new task carrying over this task\'s content',
    'このタスクを参照しているタスク':     'Tasks referencing this task',
    '💬 コメントより':                    '💬 From comment',
    '📋 詳細情報':                        '📋 Details',
    'クリックで詳細情報の開閉':           'Click to expand/collapse details',
    'このラベルで絞り込み':               'Filter by this label',
    'このマイルストーンで絞り込み':       'Filter by this milestone',
    '詳細':                               'Details',
    '(Markdown対応)':                     '(Markdown supported)',
    'コメント / アクティビティ':          'Comments / Activity',
    '💬 コメントのみ':                    '💬 Comments Only',
    '🔄 アクティビティのみ':              '🔄 Activity Only',
    'コメントを投稿':                     'Post Comment',
    '操作':                               'Actions',
    '🗑 タスクを削除':                    '🗑 Delete Task',
    '保存':                               'Save',
    'キャンセル':                         'Cancel',
    '✓ 完了日':                           '✓ Completed',
    '未設定':                             'Not set',
    'ラベル':                             'Labels',
    'ラベルを追加...':                    'Add label...',
    '編集':                               'Edit',
    'プレビュー':                         'Preview',
    '詳細をMarkdownで記述...':            'Describe in Markdown...',
    '更新する':                           'Update',
    '保存済み ✓':                        'Saved ✓',

    // ── プレースホルダー / 入力 ──────────────────────────────
    '投稿者名':                           'Author name',
    '担当者名':                           'Assignee name',
    'コメントをMarkdownで入力...':        'Write a comment in Markdown...',
    'このURLをコピーしてください:':       'Please copy this URL:',
    '投稿者名が設定されていません。\n「名無し」として投稿しますか？\n\nキャンセルすると投稿を中止します。投稿者欄に直接名前を入力するか、画面右上のアカウントから名前を設定できます。':
      'The author name is not set.\nDo you want to post as "Anonymous"?\n\nIf you cancel, the comment will not be posted. You can type a name directly in the author field, or set your name from the account menu at the top right.',
    '投稿者名を入力するか、マイタスクで名前を設定してください': 'Enter an author name, or set your name in My Tasks',

    // ── 工数入力 ────────────────────────────────────────────
    '工数 (h)':                           'Hours (h)',
    '工数入力（どちらか一方でも可）':     'Log Hours (either field optional)',
    '投稿時にタスクへ加算されます':       'Accumulated to task on submit',
    '＋ 工数を追加':                      '＋ Add Hours',
    '✕ 工数をキャンセル':                 '✕ Cancel Hours',
    '見積 (h)':                           'Est. (h)',
    '実績 (h)':                           'Actual (h)',

    // ── タスク追加モーダル ──────────────────────────────────
    'タスクを追加':                       'Add Task',
    'タイトル *':                         'Title *',
    'タスクのタイトル':                   'Task title',
    'ストーリーポイント':                 'Story Points',
    '作成者':                             'Creator',
    '作成者名':                           'Creator name',
    'マイルストーン':                     'Milestone',
    'タスクの詳細をMarkdownで記述できます...': 'Describe the task in Markdown...',
    '＋ 項目追加':                        '+ Add item',
    'チェック項目を入力して Enter':       'Enter item and press Enter',
    'ラベルを入力して Enter':             'Enter label and press Enter',

    // ── プロジェクト設定モーダル ────────────────────────────
    '新規プロジェクト':                   'New Project',
    'プロジェクト名 *':                   'Project Name *',
    '例: Webアプリリニューアル':          'e.g. Web App Renewal',
    '説明':                               'Description',
    'メンバー（カンマ区切り）':           'Members (comma-separated)',
    '例: 田中, 鈴木, 佐藤':              'e.g. Alice, Bob, Carol',
    'プロジェクトカラー':                 'Project Color',
    '終了日':                             'End Date',
    '閉じる':                             'Close',

    // ── マイルストーン ──────────────────────────────────────
    'マイルストーン管理':                 'Milestone Management',
    '◆ イベント':                         '◆ Events',
    'イベント':                           'Events',
    'イベントを追加':                     'Add Event',
    'イベントを編集':                     'Edit Event',
    '日付 *':                             'Date *',
    '⚠ 期限が開始日より前です':           '⚠ Due date is before the start date',
    '新規マイルストーン':                 'New Milestone',
    '＋ マイルストーンを追加':            '＋ Add Milestone',
    '名前 *':                             'Name *',
    'カラー':                             'Color',
    'マイルストーンの説明...':            'Milestone description...',
    '例: v1.0リリース':                  'e.g. v1.0 Release',
    '✏️ 自分の変更':                      '✏️ My Changes',

    // ── プラグイン管理UI（設定画面「プラグイン」ペイン） ────
    'プラグイン管理':                     'Plugin Manager',
    '🔌 プラグイン管理':                  '🔌 Plugin Manager',
    'インストール済み':                   'Installed',
    'プラグインを追加':                   'Add Plugin',
    'プラグインがありません':             'No plugins installed',
    'JSファイルをここにドロップ':         'Drop JS file here',
    'ファイルを選択':                     'Choose File',
    'インストール中...':                  'Installing...',
    '保存中...':                          'Saving...',
    '💾 保存して反映':                    '💾 Save & Reload',
    '変更後はページをリロードして反映':   'Save & reload to apply changes',
    'plugins.js を保存しました。ページをリロードして反映してください。':
      'plugins.js saved. Reload the page to apply changes.',
    '⠿ ドラッグで読み込み順を変更できます。チェックを外すと無効化されます（リロードで反映）。削除してもJSファイルは残ります。':
      '⠿ Drag to reorder. Unchecking disables the plugin (reload to apply). Removing from list keeps the JS file.',
    '説明未登録':                         'No description',
    'このプラグインには設定項目がありません': 'This plugin has no configurable settings',
    '設定を保存しました（リロードで反映）': 'Settings saved (reload to apply)',

    // ── プラグイン個別設定モーダル ──────────────────────────
    'プラグイン設定':                     'Plugin Settings',

    // ── 競合ダイアログ ──────────────────────────────────────
    '保存競合が検出されました':           'Save Conflict Detected',
    'すべて自分を残す':                   'Keep All Mine',
    'すべて相手を残す':                   'Keep All Theirs',
    '👤 相手の変更':                      '👤 Their Changes',
    '保存を完了する':                     'Complete Save',

    // ── ステータス ──────────────────────────────────────────
    'To Do':                              'To Do',
    '未接続':                             'Disconnected',

    // ── ツールチップ / トースト ──────────────────────────────
    '昨日':                               'Yesterday',
    'TOPへ戻る':                          'Back to Top',
    '他のメンバーの変更を取得':           'Fetch latest changes',
    'ドラッグで幅を変更':                 'Drag to resize',
    'このタスクのURLをコピー':            'Copy task URL',
    'このコメントのURLをコピー':          'Copy comment URL',
    'コメントリンクをコピー':             'Copy comment link',
    'ドラッグで並び替え':                 'Drag to reorder',
    'クリックで編集':                     'Click to edit',
    '作成から24時間以内のみ編集できます': 'Editable within 24h of creation',
    'メンション数':                       'Mention count',
    '未読メンション数':                   'Unread mentions',
    '既読・未読: すべて':                 'Read/Unread: All',
    '未読のみ':                           'Unread only',
    'すべて既読にする':                   'Mark all as read',
    '既読にする':                         'Mark as read',
    '✓ 既読にする':                       '✓ Mark as read',
    '未読に戻す':                         'Mark as unread',
    '↩ 未読に戻す':                       '↩ Mark as unread',
    '未読':                               'Unread',
    '未読のメンションはありません':       'No unread mentions',
    '担当タスク数':                       'Assigned tasks',
    '履歴から削除':                       'Remove from history',
    '✅ コピー完了':                      '✅ Copied',
    
    // Markdown書式ツールチップ & プレースホルダー
    'ファイル・画像を添付':               'Attach file / image',
    '太字 (Ctrl+B)':                      'Bold (Ctrl+B)',
    '斜体 (Ctrl+I)':                      'Italic (Ctrl+I)',
    'インラインコード':                   'Inline code',
    'リスト':                             'List',
    '見出し':                             'Heading',
    '取り消し線':                         'Strikethrough',
    '引用':                               'Quote',
    '表を挿入':                           'Insert table',
    '表を挿入（タブ区切りテキストを選択して押すと表に変換）': 'Insert table (select tab-separated text and click to convert)',
    '1行目をヘッダーにする':              'Use first row as header',
    'ヘッダーは空欄にする':               'Leave header empty',
    'コードブロック':                     'Code Block',
    '言語を選択':                         'Select Language',
    '太字':                               'Bold',
    '斜体':                               'Italic',
    'コード':                             'Code',
    '項目':                               'Item',
    'テキスト':                           'Text',
    '引用テキスト':                       'Quote text',
    '列':                                 'Col ',
    
    '削除':                               'Delete',
    'フォルダの取得に失敗しました':       'Failed to retrieve folder',
    '保存しました':                       'Saved',
    '保存しました（他の変更を自動マージ）': 'Saved (auto-merged changes)',
    '保存しました（競合を解決）':         'Saved (conflict resolved)',
    '保存に失敗しました':                 'Save failed',
    '新規ファイルを作成しました':         'New file created',
    'フォルダを開けませんでした':         'Could not open folder',
    'フォルダに接続できません。「別のフォルダを開く」で選び直してください': 'Cannot connect to the folder. Choose it again with "Open Another Folder".',
    'アクセスが拒否されました':           'Access denied',
    '既に最新です':                       'Already up to date',
    '更新に失敗しました':                 'Update failed',
    'マイルストーンを更新しました':       'Milestone updated',
    'マイルストーンを追加しました':       'Milestone added',
    'マイルストーンを削除しました':       'Milestone deleted',
    'イベントを追加しました':             'Event added',
    'イベントを更新しました':             'Event updated',
    'イベントを削除しました':             'Event deleted',
    '日付を入力してください':             'Please enter a date',
    'このイベントを削除しますか？':       'Delete this event?',
    'マイルストーンを並び替えました':     'Milestones reordered',
    'プロジェクトを更新しました':         'Project updated',
    'プロジェクトを作成しました':         'Project created',
    'プロジェクトを削除しました':         'Project deleted',
    'プロジェクトの説明':                 'Project description',
    'メニュー':                           'Menu',
    '🗑 プロジェクトを削除':              '🗑 Delete Project',
    'スマホで作成したプロジェクトを、このスマホから削除します。PCへ渡し済みの場合も、PC側には残ります。削除する前に、エクスポートや「変更を書き出し」でPCへ渡してください。':
      'Deletes a project created on this phone from this phone. If you have already passed it to the PC, it stays on the PC. Before deleting, pass it to the PC with Export or "Export changes".',
    'コメントを投稿しました':             'Comment posted',
    'コメントと工数を投稿しました':       'Comment & hours posted',
    'コメントを更新しました':             'Comment updated',
    // 作業タイマー（v1.3.0）
    '▶ 作業開始':                         '▶ Start Work',
    '⏹ 停止して記録':                     '⏹ Stop & Log',
    '⏹ 停止':                            '⏹ Stop',
    '破棄':                               'Discard',
    '作業中：':                           'Working on: ',
    '別フォルダで作業中：':               'Working in another folder: ',
    'クリックで作業中のタスクを開く':     'Click to open the task in progress',
    '停止して記録':                       'Stop and log',
    '記録せずに破棄':                     'Discard without logging',
    '作業時間を計測し、停止すると実績としてコメントに記録します': 'Time your work; stopping logs the actual hours as a comment',
    '作業を開始しました':                 'Work started',
    '計測を破棄しました':                 'Timer discarded',
    '短すぎるため記録しませんでした（1分未満）': 'Not logged: shorter than 1 minute',
    '再生中のタスクが見つからないため、計測を破棄しました': 'The task being timed was not found, so the timer was discarded',
    '作業時間を記録できませんでした':     'Could not log the work time',
    '別のフォルダで再生中のため、そちらのフォルダで停止してください': 'A timer is running in another folder. Stop it in that folder first',
    '別のタブ／フォルダで再生中のため、先にそちらで停止してください': 'A timer is running in another tab or folder. Stop it there first',
    'タイマーを開始できませんでした（ブラウザの保存領域に書き込めません）': 'Could not start the timer (browser storage is not writable)',
    '分を数値で入力してください':         'Enter the minutes as a number',
    '別のフォルダで計測中のタイマーを、記録せずに破棄します。よろしいですか？': 'Discard the timer running in another folder without logging it?',
    '記録する作業時間を分で入力してください。\n空欄のままOKを押すと、記録せずに破棄します。\nキャンセルすると、計測を続けます。': 'Enter the work time to log, in minutes.\nPress OK with the field empty to discard without logging.\nPress Cancel to keep timing.',
    'タスクを削除しました':               'Task deleted',
    '日付を更新しました':                 'Date updated',
    'リンクをコピーしました':             'Link copied',
    'Wiki を保存しました':               'Wiki saved',
    '旧形式を検出しました。次回保存時に分割形式へ移行します。': 'Legacy format detected. Will migrate on next save.',
    '分割形式への移行が完了しました':     'Migration to split format complete',
    '競合の解決をキャンセルしました。': 'Conflict resolution cancelled.',
    // ── 保留した競合・同時編集の保護（v1.1.26）──
    '解決する':                           'Resolve',
    '競合は保留のままです。画面下のバナーからいつでも解決できます': 'Conflicts remain pending. You can resolve them anytime from the banner at the bottom.',
    '競合を解決しました':                 'Conflicts resolved',
    '⚠️ 保存を保留しました（ファイルを読み込めません）。自動で再試行します': '⚠️ Save postponed (the file could not be read). Retrying automatically',
    '⚠️ 保存できていません。フォルダの状態を確認し、Ctrl+S で再保存してください': '⚠️ Changes are not saved. Check the folder and press Ctrl+S to save again',
    '他の人のWiki変更を自動マージしました': 'Merged changes made by others in the Wiki',
    '⚠️ Wikiが他の人の変更と重なりました。画面下のバナーから解決してください': '⚠️ Your Wiki edit overlaps with another person\'s change. Resolve it from the banner at the bottom',
    '他の人の詳細の変更を自動マージしました': 'Merged changes made by others in the description',
    '⚠️ 詳細が他の人の変更と重なりました。画面下のバナーから解決してください': '⚠️ Your description edit overlaps with another person\'s change. Resolve it from the banner at the bottom',
    'プロジェクトを選択してください':     'Please select a project',
    '.js ファイルをドロップしてください': 'Please drop a .js file',
    'フォルダが設定されていません。一度モーダルを閉じて再度開いてください': 'No folder set. Close and reopen the modal.',
    'フォルダが選択されていません':       'No folder selected',

    // ── UI・ラベル（単体） / 空の状態 / 確認 ────────────────
    '見積':                               'Est.',
    '実績':                               'Actual',
    '追加':                               'Add',
    '項目を追加... (Enterで追加)':        'Add item... (Press Enter)',
    '読み込み中…':                        'Loading...',
    '匿名':                               'Anonymous',
    '名無し':                             'Anonymous',
    '（なし）':                           '(None)',
    '（空）':                             '(Empty)',
    '（見つかりません）':                 '(Not found)',
    '開いているタスクがありません':       'No task panel is open',
    '現在のプロジェクトが特定できません': 'Current project could not be determined',
    'はい':                               'Yes',
    'いいえ':                             'No',
    'マイルストーンを編集':               'Edit Milestone',
    'プロジェクトを編集':                 'Edit Project',
    '上の「自分」で自分の名前を選択してください。': 'Please select your name from "Me" above.',
    'メンションはありません':             'No mentions',
    '担当タスクはありません':             'No assigned tasks',
    '履歴を削除しました':                 'History cleared',
    '保存されたフォルダがありません':     'No saved folders',
    '履歴が見つかりません':               'History not found',
    'ファイルを作成できませんでした':     'Could not create file',
    'フォルダが開かれていません':         'No folder opened',
    '保存中です。しばらくお待ちください': 'Saving... Please wait',
    '名前を入力してください':             'Please enter a name',
    'プロジェクト名を入力してください':   'Please enter a project name',
    'タイトルを入力してください':         'Please enter a title',
    'コメントを入力してください':         'Please enter a comment',
    '画像を保存中...':                    'Saving image...',
    '画像を貼り付けました':               'Image pasted',
    'ファイルを保存中...':                'Saving file...',
    '🔄 更新中...':                       '🔄 Refreshing...',

    // ── 確認ダイアログ（confirm）────────────────────────────
    '変更が保存されていません。TOPに戻りますか？': 'Unsaved changes. Return to TOP?',
    'フォルダ履歴をすべて削除しますか？': 'Clear all folder history?',
    'このマイルストーンを削除しますか？\n（タスクの割り当ては解除されます）': 'Delete this milestone?\n(Task assignments will be removed)',
    '変更が保存されていません。閉じますか？': 'Unsaved changes. Close anyway?',
    'このタスクを削除しますか？': 'Delete this task?',
    'このコメントを削除しますか？\n工数が登録されている場合は合計から減算されます。': 'Delete this comment?\nLogged hours will be deducted.',
    'Wikiの変更が保存されていません。切り替えますか？\n（「キャンセル」で編集を続けられます）': 'Unsaved Wiki changes. Switch views?\n(Click "Cancel" to continue editing)',

    // ── その他 ──────────────────────────────────────────────
    'タスク':                             'Task',
    '# プロジェクト概要\n\nここにWikiをMarkdownで記述してください。\n\n## 目的\n\n## アーキテクチャ\n\n## 開発環境のセットアップ':
      '# Project Overview\n\nWrite your Wiki in Markdown here.\n\n## Purpose\n\n## Architecture\n\n## Development Setup',

    // ── サイドバー折りたたみ ─────────────────────────────────
    'サイドバーを折りたたむ':             'Collapse sidebar',
    'サイドバーを展開':                   'Expand sidebar',

    // ── 担当者名変更 ─────────────────────────────────────────
    '担当者名を変更':                     'Rename assignee',
    '✏️ 名前変更':                        '✏️ Rename',
    '名前が選択されていません':           'No name selected',
    '名前が変わっていません':             'Name is unchanged',

    // ── アバター画像 ────────────────────────────────────────
    'アバター画像を設定':                 'Set avatar image',
    '🖼 アバター画像の設定':              '🖼 Set Avatar Image',
    '画像をドロップ または クリックして選択': 'Drop image or click to select',
    'JPG / PNG / GIF · 推奨 200×200px 以上': 'JPG / PNG / GIF · Recommended 200×200px or larger',
    '🗑 削除':                            '🗑 Delete',
    'アバター画像の保存に失敗しました':   'Failed to save avatar image',
    'アバター画像を保存しました':         'Avatar image saved',
    'アバター画像を削除しました':         'Avatar image deleted',

    // ── 設定画面（全体設定） ────────────────────────────────
    '設定':                               'Settings',
    '⚙️ 設定':                            '⚙️ Settings',
    'アプリ全体の設定を管理します':       'Manage application-wide settings',
    '📋 バージョン':                      '📋 Version',
    '🔌 プラグイン':                      '🔌 Plugins',
    // ── 設定 → アカウント（v1.2.10） ─────────────────────────
    '👤 アカウント':                      '👤 Accounts',
    // v1.2.12: 説明文を「右上のアカウント選択と、」で改行したため、前半・後半に分けて訳す
    'プロジェクトのメンバー・担当者に登録されている名前を管理します。削除したアカウントは、右上のアカウント選択と、':
      'Manage the names registered as project members and assignees. A deleted account is removed from the account selector at the top right and',
    '新しい担当者・メンバーの候補から外れます（既存のタスクやコメントはそのまま残ります）。':
      'from the candidates for new assignees and members (existing tasks and comments are kept).',
    '期限: 未設定':                       'Due: Not set',
    '担当: 未設定':                       'Assignee: Not set',
    '期限を変更':                         'Change due date',

    // ── 進捗率の説明（？ポップアップ）・期限の相対表示（v1.4.3） ──
    '計算方法を見る':                     'How is this calculated?',
    '進捗率の計算方法':                   'How progress is calculated',
    '進捗率 ＝ 完了タスクの重み合計 ÷ 全タスクの重み合計': 'Progress = total weight of completed tasks ÷ total weight of all tasks',
    '重みはタスクのSPです。SP未設定のタスクは、設定済みタスクの平均SPで換算します。': "A task's weight is its SP. Tasks without SP are counted as the average SP of the tasks that have one.",
    'SPが未設定のため、全タスクを同じ重みで計算しています': 'No task has SP, so every task is given the same weight.',
    'チェックリストの進捗は含みません。ガントチャートのバーの％は、チェックリストを含む進捗です。': 'Checklist progress is not included. The % on Gantt bars includes checklist progress.',
    '表示中（絞り込み後）のタスクが対象です。グラフの総SP・残SPは、SPが設定されたタスクだけの合計です。': 'Applies to the tasks currently shown (after filters). Total/remaining SP in the chart count only tasks that have SP.',
    'ガントチャートの進捗率の計算方法':   'How Gantt progress is calculated',
    'チェックリストの進捗を含めた進捗です。完了タスクは100%、未完了タスクはチェックリストの達成率（最大99%）として、SPで重み付けして平均しています。': 'Progress including checklists. Completed tasks count as 100%; open tasks count as their checklist completion rate (max 99%), averaged with SP weights.',
    'SP未設定のタスクは、設定済みタスクの平均SPで換算します。': 'Tasks without SP are counted as the average SP of the tasks that have one.',
    'プロジェクト一覧・バーンダウンの進捗率は「完了タスクのみ」で計算するため、数字が異なります。': 'Progress on the project list and burndown counts completed tasks only, so the numbers differ.',
    'バーの％は進捗（チェックリスト含む）': 'Bar % = progress (incl. checklist)',
    // ── マイタスク改善（v1.4.4） ──
    '7日以内':                              'Within 7 days',
    '8日以降':                              'Later',
    '完了済み':                              'Completed',
    '実績/見積(h)':                      'Actual / Est. (h)',
    '担当なし':                              'Unassigned',
    '担当: 自分':                          'Assignee: me',
    // ── v1.4.5：残り・消化率、列設定、取り消し ──
    '残り(h)':                          'Left (h)',
    '消化率':                              'Used %',
    '工数（残り）':                        'Hours (remaining)',
    '⚙ 列の設定':                        '⚙ Columns',
    'リストに表示する列を設定します':      'Choose which columns to show in the list',
    'SP合計／工数（実績/見積）':        'Total SP / hours (actual/est.)',
    '元に戻す':                            'Undo',
    '担当者を変更':                       'Change assignee',
    '＋ アカウントを追加':                '＋ Add Account',
    'スマホモードでは閲覧のみです。追加・削除・変更はPC版で行ってください': 'View only in mobile mode. Add, delete and edit accounts on the PC version.',
    'アカウントがありません':             'No accounts',
    '左の一覧からアカウントを選択してください': 'Select an account from the list',
    '自分':                               'Me',
    '削除済み':                           'Deleted',
    '🖼️ アイコンを設定':                  '🖼️ Set Icon',
    '✏️ 名前を変更する':                  '✏️ Rename',
    '↩ 復元':                             '↩ Restore',
    '関係するプロジェクト':               'Related Projects',
    '📦 完了済み':                        '📦 Archived',
    'メンバー':                           'Member',
    '担当タスクのみ':                     'Assigned tasks only',
    '担当タスクなし':                     'No assigned tasks',
    '関係するプロジェクトはありません':   'No related projects',
    'アカウント名に「,」「、」や改行は使えません': 'Account names cannot contain commas or line breaks',
    'アカウント名は40文字以内にしてください': 'Account names must be 40 characters or fewer',
    '設定ファイルに保存できませんでした': 'Could not save to the settings file',
    '追加するアカウントの名前を入力してください:': 'Enter the name of the account to add:',
    'アプリバージョン情報':               'App Version Info',
    'バージョン:':                        'Version:',
    '最終更新:':                          'Last updated:',
    'Wiki（使い方ガイド）':               'Wiki (User Guide)',
    'プラグイン開発者ガイド':             'Plugin Developer Guide',
    'バグ報告・機能要望 (Issues)':        'Report Bugs / Feature Requests (Issues)',
    '使用ライブラリ':                     'Libraries Used',
    'marked.js — Markdown パース（MIT）':       'marked.js — Markdown parsing (MIT)',
    'Chart.js — グラフ描画（MIT）':              'Chart.js — Charts (MIT)',
    'highlight.js — シンタックスハイライト（BSD-3-Clause）': 'highlight.js — Syntax highlighting (BSD-3-Clause)',

    // ── プロジェクト設定モーダル（基本設定タブ） ────────────
    '⚙️ プロジェクト設定':                '⚙️ Project Settings',
    'プロジェクト設定':                   'Project Settings',
    '基本設定':                           'Basic',
    'テンプレート':                       'Templates',
    'タブ表示設定':                       'Tab Visibility',
    'カンバン':                           'Kanban',
    'ガントチャート':                     'Gantt Chart',
    'バーンダウン':                       'Burndown',
    'Wiki':                               'Wiki',
    '※ リストタブは常に表示されます':     '※ The List tab is always shown',
    'リスト一覧 列表示設定':              'List View Column Visibility',
    'SP':                                 'SP',
    '工数（予定）':                       'Est. Hours',
    '工数（実績）':                       'Actual Hours',
    '⚙️ プロジェクト設定を開く':          '⚙️ Open Project Settings',
    'この表示はプロジェクト設定で非表示になっています': 'This view is hidden in project settings',

    // ── プロジェクト設定モーダル（テンプレートタブ） ────────
    'タスクテンプレート':                 'Task Templates',
    '＋ テンプレートを追加':              '＋ Add Template',
    'テンプレートを追加':                 'Add Template',
    'テンプレートを編集':                 'Edit Template',
    'テンプレート名 *':                   'Template Name *',
    '例: デプロイチェックリスト':         'e.g. Deployment Checklist',
    '本文（詳細）':                       'Body (Description)',
    '初期チェックリスト（1行1項目）':     'Initial Checklist (one item per line)',
    'テンプレート名を入力してください':   'Please enter a template name',
    'チェックリストなし':                 'No checklist',

    // ── プロジェクト設定モーダル（ラベルタブ） ──────────────
    'ラベル管理':                         'Label Management',
    '＋ ラベルを追加':                    '＋ Add Label',
    'ラベルを追加':                       'Add Label',
    'ラベルを編集':                       'Edit Label',
    'ラベル名 *':                         'Label Name *',
    '例: バグ':                          'e.g. Bug',
    '色':                                 'Color',
    'ラベル名を入力してください':         'Please enter a label name',
    'プロジェクト設定を保存しました':     'Project settings saved',

    // ── プロジェクト設定モーダル（休み設定タブ）※Ganttチャート用 ──
    '休み設定':                           'Holidays',
    '休み設定（ガントチャートに反映）':   'Holidays (reflected in Gantt chart)',
    '＋ 追加':                            '＋ Add',
    '休みは登録されていません':           'No holidays registered',
    '日付を選択してください':             'Please select a date',
    'すでに登録されています':             'Already registered',

    // ── 共通の休み／休みカレンダー（v1.4.0〜） ──
    '📅 共通の休み':                      '📅 Common Holidays',
    '全プロジェクトのガントチャートに反映する休みです。日付をクリックすると休みのON/OFFを切り替えられ、ドラッグで範囲をまとめて切り替えられます（変更はその場で保存されます）。プロジェクトごとの指定が優先されます。':
      'Holidays applied to the Gantt chart of every project. Click a date to turn it on or off, or drag to switch a range at once (changes are saved immediately). Each project\'s own settings take priority.',
    '日付をクリックで切り替え、ドラッグで範囲をまとめて切り替えられます。共通の休みは「設定 → 共通の休み」で登録します。このプロジェクトの指定が優先されます。':
      'Click a date to toggle it, or drag to switch a range at once. Common holidays are registered under Settings → Common Holidays. This project\'s own settings take priority.',
    '共通の休みは、このデータフォルダを使う全員・全プロジェクトのガントチャートに反映されます。各プロジェクトの「休み設定」で、共通の休みを適用しない日や、そのプロジェクトだけの休みを指定できます。':
      'Common holidays apply to the Gantt chart of every project, for everyone using this data folder. In each project\'s "Holidays" tab you can exclude days from the common holidays or add holidays for that project only.',
    '休み':                               'Holiday',
    '日曜（常に休みとして表示）':         'Sunday (always shown as a holiday)',
    '共通の休み':                         'Common holiday',
    'HTMLと同じ場所に skin フォルダを作成': 'Create skin folder next to the HTML',
    '管理中のフォルダ:': 'Managed folder:',
    '（未作成）': '(not created)',
    'skin フォルダを作成できませんでした。「フォルダを選択」で taskflowzero.html のあるフォルダを選んでください。': 'Could not create the skin folder. Use "Select folder" and choose the folder containing taskflowzero.html.',
    'taskflowzero.html と同じ場所に skin フォルダがありません。「フォルダを選択」で taskflowzero.html のあるフォルダを選ぶと作成します。': 'There is no skin folder next to taskflowzero.html. Use "Select folder" and choose the folder containing taskflowzero.html to create it.',
    '🎨 スキン': '🎨 Skins',
    'taskflowzero.html と同じ場所の skin フォルダから読み込みます。選択はこのブラウザに保存されます。': 'Skins are loaded from the skin folder next to taskflowzero.html. Your choice is saved in this browser.',
    'ファイルを追加': 'Add files',
    '再読み込み': 'Reload',
    '📁 フォルダを選択': '📁 Select folder',
    '管理中のフォルダが、HTMLと同じ場所の skin フォルダと異なります。「フォルダを選択」で選び直してください。': 'The managed folder is not the skin folder next to the HTML. Use "Select folder" to choose it.',
    '一覧へのドラッグ＆ドロップでも追加できます。スキンはJavaScriptのため、信頼できるファイルだけを追加してください。': 'You can also drag and drop onto the list. Skins are JavaScript, so add only files you trust.',
    '標準': 'Default',
    'ライト・ダーク': 'Light & Dark',
    'ライトのみ': 'Light only',
    'ダークのみ': 'Dark only',
    '読み込めません': 'Failed to load',
    'スキンを読み込めませんでした': 'Failed to load the skin',
    'スキン一覧を更新しました': 'Skin list updated',
    'HTMLと同じ場所の skin フォルダを選んでください': 'Select the skin folder next to the HTML',
    'skin フォルダが見つかりません': 'skin folder not found',
    'スキンフォルダを変更しました': 'Skin folder changed',
    'スキンを追加しました': 'Skin added',
    'スキンのファイルではありません': 'Not a skin file',
    'スキンの追加に失敗しました': 'Failed to add the skin',
    'スキンを削除しました': 'Skin deleted',
    'スキンの削除に失敗しました': 'Failed to delete the skin',
    'このプロジェクトだけの休み':         'This project only',
    '共通の休みを適用しない日':           'Common holiday not applied',
    '休みにしない日（共通の休みにない日のため、現在は対象外）': 'Excluded day (not a common holiday, so it currently has no effect)',
    'データフォルダを開くと設定できます': 'Open a data folder to edit these settings',
    '共通の休みを保存できませんでした':   'Could not save the common holidays',
    '共通の休みを適用しない日の設定は、PC版で行ってください': 'Set days where common holidays do not apply on the PC version',
    '共通の休み設定も一緒に渡されます。': 'Common holiday settings are included as well.',
    '詳細設定を表示 ▼':                   'Show more options ▼',
    '詳細設定を閉じる ▲':                 'Hide options ▲',

    // ── プロジェクト設定モーダル（保存タブ：エクスポート）v1.1.7〜 ──
    'プロジェクトのエクスポート':         'Export Project',
    'このプロジェクトのタスク・マイルストーン・Wiki・ラベル設定などをすべて含むJSONファイルをダウンロードします。':
      'Download a JSON file containing all of this project\'s tasks, milestones, Wiki pages, and label settings.',
    'ダウンロードしたファイルは、別のTaskFlowZero環境の「プロジェクト一覧」画面からインポートできます。':
      'The downloaded file can be imported from the "Project List" screen in another TaskFlowZero environment.',
    '添付ファイル（画像・ファイル）を含める（ZIP形式でダウンロード）':
      'Include attachments (images / files) — downloads as a ZIP',
    '📤 エクスポート':                    '📤 Export',

    // ── プロジェクト一覧（インポート）v1.1.7〜 ──────────────
    '📥 インポート':                      '📥 Import',
    'プロジェクトファイルの形式が正しくありません': 'Invalid project file format',
    'JSONの読み込みに失敗しました（ファイル形式を確認してください）': 'Failed to read JSON (please check the file format)',
    'ファイルの読み込みに失敗しました':   'Failed to read the file',
    '⚠️ このプロジェクトの添付ファイルはJSONに含まれていません。必要な場合はエクスポート元の files フォルダから手動でコピーしてください':
      '⚠️ This project\'s attachments are not included in the JSON. If needed, manually copy them from the "files" folder at the export source.',
    'ZIP内にproject.jsonが見つかりません': 'project.json not found inside the ZIP file',
    'project.jsonの読み込みに失敗しました': 'Failed to read project.json',
    'フォルダが開かれていないため、添付ファイルは保存されませんでした': 'Attachments were not saved because no folder is open',
    'プロジェクトをエクスポートしました': 'Project exported',

    // ── 全体検索プラグイン（plugin_search.js） ──────────────
    '🔍 全体検索':                        '🔍 Global Search',
    '全体検索':                           'Global Search',
    '全プロジェクトのタスク、コメント、Wikiから横断的に検索します': 'Search across tasks, comments, and Wiki in all projects',
    '検索キーワードを入力...':            'Enter search keywords...',
    'すべての項目':                       'All Items',
    'タスク・詳細':                       'Tasks & Details',
    'コメント':                           'Comments',
    'Wiki・概要':                        'Wiki & Overview',
    '完了プロジェクトを除外':             'Exclude archived projects',
    '検索キーワードを入力してください':   'Please enter search keywords',
    '📖 Wiki / プロジェクト概要':          '📖 Wiki / Project Overview',
    '📋 タスク':                          '📋 Task',
    'プロジェクト: すべて':               'Project: All',
    'マイルストーン: すべて':             'Milestone: All',
    'プロジェクトを選ぶとマイルストーンで絞り込めます': 'Select a project to filter by milestone',
    '🏁 マイルストーン指定中は、Wiki・概要は検索対象外です': '🏁 Wiki & Overview are not searched while a milestone is selected',
    '（ショートカット: Ctrl + Shift + F）': '(Shortcut: Ctrl + Shift + F)',

    // ── 翻訳漏れの補完（v1.1.28） ──────────────────────────
    // ヘッダー：ボタンのラベルは translateNode が絵文字付きのキーで引くが、tooltip（title）は文言のみ
    'テーマ切替':                         'Toggle theme',
    'フォルダ変更':                       'Change Folder',
    '開発を支援する (GitHub Sponsors)':   'Support Development (GitHub Sponsors)',
    '📁 HTMLと同じ場所の plugin を選択':  '📁 Select the plugin folder next to the HTML',
    'taskflowzero.html と同じ場所にある plugin フォルダを選びます（taskflowzero.html のあるフォルダを選んだ場合は、その中の plugin フォルダを使います）':
      'Select the plugin folder located next to taskflowzero.html (if you pick the folder that contains taskflowzero.html, its plugin folder is used)',
    '管理中のフォルダ':                   'Managed folder',
    '（データフォルダの外）':             '(outside the data folder)',
    '実際に読み込まれるのは taskflowzero.html と同じ場所の plugin フォルダです。管理中のフォルダがそれと異なると、有効/無効の切替・保存・設定は次回起動に反映されません。':
      'Plugins that actually run are loaded from the plugin folder next to taskflowzero.html. If the managed folder is different, enabling/disabling, saving and settings will not take effect at the next launch.',
    '✓ 実際に読み込まれるプラグインフォルダと一致しています':
      '✓ This matches the plugin folder that is actually loaded',
    '⚠ このフォルダは、実際に読み込まれるプラグインフォルダ（taskflowzero.html と同じ場所の plugin）と別のようです。ここで有効/無効や設定を変更しても、次回起動には反映されません。「HTMLと同じ場所の plugin を選択」で、HTMLと同じ場所の plugin フォルダを選んでください。':
      '⚠ This folder seems to differ from the plugin folder that is actually loaded (the plugin folder next to taskflowzero.html). Changes to enabling/disabling or settings here will not take effect at the next launch. Use "Select the plugin folder next to the HTML" to choose the plugin folder next to the HTML.',
    'taskflowzero.html と同じ場所に plugin フォルダ（plugin_manifest.js）が見つかりません。プラグインを使うには、HTMLと同じ場所に plugin フォルダを置き、「HTMLと同じ場所の plugin を選択」で選んでください。':
      'No plugin folder (plugin_manifest.js) was found next to taskflowzero.html. To use plugins, place a plugin folder next to the HTML and select it with "Select the plugin folder next to the HTML".',
    '手動で選んだフォルダの権限を確認できなかったため、今回だけデータフォルダ配下の plugin を表示しています（記憶したフォルダは変更していません）。「HTMLと同じ場所の plugin を選択」で選び直してください。':
      'Permission for the manually selected folder could not be confirmed, so the plugin folder under the data folder is shown for now (the remembered folder has not been changed). Re-select it with "Select the plugin folder next to the HTML".',
    'まだ読み込まれていません（HTMLと同じ場所の plugin フォルダに置いてリロードすると有効になります）':
      'Not loaded yet (place it in the plugin folder next to the HTML and reload to enable it)',
    'プラグインフォルダを変更しました':   'Plugin folder changed',
    // Wiki
    'ページ':                             'Pages',
    'ページを追加':                       'Add page',
    'ページ一覧を表示/非表示':            'Show/hide page list',
    '🔗 リンク':                          '🔗 Link',
    'このページへのリンクをコピー（コメント等に貼り付け可能）': 'Copy link to this page (can be pasted into comments, etc.)',
    'この見出しへのリンクをコピー':       'Copy link to this heading',
    'Wikiへのリンクをコピーしました。コメントや詳細に貼り付けられます': 'Wiki link copied. You can paste it into comments or details',
    // タスク詳細・モーダル
    '一番下へ移動':                       'Jump to bottom',
    '作成から24時間以内のみ編集できます': 'Can only be edited within 24 hours of creation',
    'テンプレートから作成':               'Create from template',
    '── テンプレートを選択 ──':           '── Select a template ──',
    '見積もり工数 (h)':                   'Estimated effort (h)',
    '🖼️ アバター画像の設定':             '🖼️ Set Avatar Image',
    '例:\n環境変数を確認\nステージングでテスト\n本番デプロイ': 'e.g.\nCheck environment variables\nTest on staging\nDeploy to production',
  };

  let _lang = 'ja';
  try { _lang = localStorage.getItem(STORAGE_KEY) || 'ja'; } catch (e) {}

  // ── 動的文字列の正規表現翻訳 ─────────────────────────────
  function translateDynamic(text) {
    if (!text) return text;
    let s = text;

    // トースト / ダイアログ関連
    // v1.6.0: 版の混在・削除コメント
    s = s.replace(/^⚠️ このフォルダは v([\d.]+) でも使われています（今は v([\d.]+)）。HTMLを更新してください$/, '⚠️ This folder is also used with v$1 (you are on v$2). Please update the HTML');
    s = s.replace(/^(C\d+) (.+) のコメントは削除されました$/, '$1 Comment by $2 was deleted');
    // 表ボタン：タブ区切りテキストの変換ピッカーのタイトル
    s = s.replace(/^(\d+)列 × (\d+)行を表に変換$/, 'Convert $1 cols × $2 rows to table');
    s = s.replace(/^フォルダを読み込みました: (.+)$/, 'Folder loaded: $1');
    s = s.replace(/^フォルダを開きました: (.+)$/, 'Folder opened: $1');
    s = s.replace(/^競合コピー (\d+) 件を自動マージしました$/, '$1 conflict copies auto-merged');
    // 保留した競合・同時編集の保護（v1.1.26）
    s = s.replace(/^⚠️ (\d+)件の競合を保留しました（画面下のバナー、または Ctrl\+S で解決できます）$/, '⚠️ $1 conflict(s) set aside (resolve from the banner at the bottom, or press Ctrl+S)');
    s = s.replace(/^競合 (\d+) 件は保留にしました。画面下のバナーからいつでも解決できます$/, '$1 conflict(s) set aside. You can resolve them anytime from the banner at the bottom');
    s = s.replace(/^⚠️ 他の人の変更と重なった項目が (\d+) 件あります$/, '⚠️ $1 item(s) overlap with changes made by others');
    s = s.replace(/^競合コピー (\d+) 件に手動解決が必要です$/, '$1 conflicts need manual resolution');
    // 同時保存で上書きされた変更の復元（v1.5.2）
    s = s.replace(/^他の人の保存で上書きされていた自分の変更を (\d+) 件復元しました$/, 'Restored $1 of your change(s) that had been overwritten by another person\'s save');
    s = s.replace(/^更新しました（(\d+)件のプロジェクトに変更あり）$/, 'Updated ($1 projects changed)');
    s = s.replace(/^タスク #(\d+) を追加しました$/, 'Task #$1 added');
    // 親子タスク（v1.5.0）
    s = s.replace(/^子タスク #(\d+) を追加しました$/, 'Child task #$1 added');
    s = s.replace(/^子 (\d+)\/(\d+) 完了$/, 'Children $1/$2 done');
    s = s.replace(/^子 (\d+)\/(\d+)$/, 'Children $1/$2');
    s = s.replace(/^↳ 親 #(\d+)$/, '↳ Parent #$1');
    s = s.replace(/^進捗 (\d+)%$/, 'Progress $1%');
    s = s.replace(/^チェック込み (\d+)%$/, 'With checklist $1%');
    s = s.replace(/^ほか (\d+) 件（検索で絞り込めます）$/, '$1 more (narrow down with search)');
    s = s.replace(/^子タスクの完了数（進捗 (\d+)%）$/, 'Child tasks done (progress $1%)');
    s = s.replace(/^親タスク: (.+)$/, 'Parent task: $1');
    s = s.replace(/^未完了の子タスクが (\d+) 件あります。それでも「完了」にしますか？\n（親の進捗・SP・工数の集計は、子タスクの合計で数えます）$/, '$1 child task(s) are not done. Mark as done anyway?\n(The parent\'s progress, SP and hours are counted from its child tasks)');
    s = s.replace(/^子タスクのマイルストーンは、親に合わせます。\n「(.+)」→「(.+)」\n親子にしますか？$/, 'A child task follows its parent\'s milestone.\n"$1" → "$2"\nSet as parent/child?');
    s = s.replace(/^このタスクを削除しますか？\n子タスク (\d+) 件は、親なしのタスクとして残ります。$/, 'Delete this task?\n$1 child task(s) will remain as tasks without a parent.');
    s = s.replace(/^#(\d+) を「(.+)」に移動$/, '#$1 moved to "$2"');
    s = s.replace(/^「(.+)」を完了にしました$/, '"$1" archived');
    s = s.replace(/^「(.+)」を完了にしますか？\n（完了にすると一覧の下部に移動します。あとから未完了に戻せます）$/, 'Archive "$1"?\n(It will move to the bottom of the list. You can unarchive it later.)');
    s = s.replace(/^「(.+)」を未完了に戻しました$/, '"$1" unarchived');
    s = s.replace(/^(C\d+) のURLをコピーしました$/, '$1 URL copied');
    s = s.replace(/^⚠️ (\d+)件の競合があります — Ctrl\+S で解決してください$/, '⚠️ $1 conflicts — press Ctrl+S to resolve');
    s = s.replace(/^(.+) を添付しました$/, '$1 attached');
    s = s.replace(/^(.+) をインストールしました$/, '$1 installed');
    s = s.replace(/^ 保存中\.\.\.$/, ' Saving...');
    s = s.replace(/^インストール失敗: (.+)$/, 'Install failed: $1');
    s = s.replace(/^保存失敗: (.+)$/, 'Save failed: $1');
    s = s.replace(/^#(\d+) を作成しました$/, '#$1 created');
    s = s.replace(/^#(\d+) の内容を引き継いで新規タスク作成画面を開きました$/, 'Opened new task screen with content carried over from #$1');
    s = s.replace(/^マイルストーン → (.+) に変更$/, 'Milestone → $1 changed');
    s = s.replace(/^貼り付けに失敗しました: (.+)$/, 'Paste failed: $1');
    s = s.replace(/^添付に失敗しました: (.+)$/, 'Attachment failed: $1');
    s = s.replace(/^プロジェクト P(\d+) が見つかりません$/, 'Project P$1 not found');
    s = s.replace(/^タスク #(\d+) が見つかりません$/, 'Task #$1 not found');
    // 作業タイマー（v1.3.0）
    const _timerDurEn = d => d.replace(/(\d+)時間/, '$1h ').replace(/(\d+)分/, '$1m').trim();
    s = s.replace(/^作業時間を記録しました（(.+)）$/, (m, d) => 'Work time logged (' + _timerDurEn(d) + ')');
    s = s.replace(/^作業タイマーが続いています（開始 (.+)）$/, 'Work timer is still running (started $1)');
    s = s.replace(/^計測が(.+)になっています。このまま記録しますか？\n\nOK：そのまま記録\nキャンセル：記録する時間を指定する／破棄する$/, (m, d) => 'The timer has reached ' + _timerDurEn(d) + '. Log it as is?\n\nOK: log as is\nCancel: specify the time to log / discard');
    s = s.replace(/^「(.+)」フォルダを開いてから再度URLにアクセスしてください$/, 'Please open the "$1" folder and access the URL again');
    s = s.replace(/^フォルダが違います（必要: (.+)、現在: (.+)）$/, 'Wrong folder (Required: $1, Current: $2)');
    s = s.replace(/^<strong>(.+)<\/strong> フォルダへのリンクから来ています。<br>下の履歴または「別のフォルダを開く」から <strong>(.+)<\/strong> を選択してください。$/, 'You followed a link to the <strong>$1</strong> folder.<br>Select <strong>$2</strong> from history or "Open Another Folder".');
    s = s.replace(/^（ファイルが見つかりません: (.+)）$/, '(File not found: $1)');
    s = s.replace(/^フォルダ「(.+)」が必要です$/, 'Folder "$1" is required');
    s = s.replace(/^「(.+)」フォルダを開いてください$/, 'Please open the "$1" folder');
    s = s.replace(/^タスク「(.+)」を削除しますか？\n子タスク (\d+) 件は、親なしのタスクとして残ります。$/, 'Delete task "$1"?\n$2 child task(s) will remain as tasks without a parent.');
    s = s.replace(/^タスク「(.+)」を削除しますか？$/, 'Delete task "$1"?');
    s = s.replace(/^マイルストーン「(.+)」を削除しますか？\n（タスクの割り当ては解除されます）$/, 'Delete milestone "$1"?\n(Task assignments will be removed)');
    s = s.replace(/^「(.+)」を削除しますか？$/, 'Delete "$1"?');
    s = s.replace(/^「(.+)」を削除しますか？\n\nこのスマホのデータから消え、元に戻せません。\nPCへ渡し済みの場合も、PC側には残ります。$/, 'Delete "$1"?\n\nIt will be removed from this phone and cannot be undone.\nIf you have already passed it to the PC, it stays on the PC.');
    s = s.replace(/^削除に失敗しました: (.+)$/, 'Failed to delete: $1');
    // マイタスク：メンション件数・既読操作
    s = s.replace(/^(\d+)件（未読 (\d+)）$/, '$1 ($2 unread)');
    s = s.replace(/^(\d+)件を既読にしました$/, '$1 mention(s) marked as read');
    // 全体検索：ヒット件数（「N 件ヒットしました」）
    s = s.replace(/^(\d+) 件ヒットしました$/, (m, n) => n === '1' ? '1 result found' : n + ' results found');
    // 全体検索：プロジェクト選択プルダウンの完了プロジェクト表記
    s = s.replace(/^(.+)（完了）$/, '$1 (Archived)');
    s = s.replace(/^"(.+)" をプラグインリストから削除しますか？\n（JSファイルは削除されません）$/, 'Remove "$1" from plugin list?\n(JS file will not be deleted)');
    // プラグイン有効/無効切り替えトースト（設定画面「プラグイン」ペイン）
    s = s.replace(/^(.+) を有効にしました（リロードで反映）$/, '$1 enabled (reload to apply)');
    s = s.replace(/^(.+) を無効にしました（リロードで反映）$/, '$1 disabled (reload to apply)');
    // テンプレート適用トースト（プロジェクト設定 → テンプレート → タスク作成モーダル）
    s = s.replace(/^テンプレート「(.+)」を適用しました$/, 'Template "$1" applied');
    
    s = s.replace(/^「(.+)」はすでに存在します。別の名前を入力してください$/, '"$1" already exists. Please enter a different name');
    s = s.replace(/^「(.+)」→「(.+)」に変更しました（(\d+)件のプロジェクトを更新）$/, 'Renamed "$1" → "$2" ($3 projects updated)');
    s = s.replace(/^「(.+)」を新しい名前に変更します。\n新しい名前を入力してください:$/, 'Rename "$1" to a new name.\nEnter a new name:');

    // アカウント管理（v1.2.10）
    s = s.replace(/^参加プロジェクト (\d+)件$/, 'Projects: $1');
    s = s.replace(/^🗑 削除済み（(\d+)件）$/, '🗑 Deleted ($1)');
    // 共通の休み／休みカレンダー（v1.4.0）
    s = s.replace(/^この年の休み: (\d+)日$/, 'Holidays this year: $1');
    s = s.replace(/^共通 (\d+)日・追加 (\d+)日・適用しない (\d+)日$/, 'Common $1 · Added $2 · Not applied $3');
    s = s.replace(/^担当 未完了 (\d+) \/ 全 (\d+)$/, 'Assigned: $1 open / $2 total');
    s = s.replace(/^アカウント「(.+)」を追加しました$/, 'Account \"$1\" added');
    s = s.replace(/^アカウント「(.+)」を削除しました$/, 'Account \"$1\" deleted');
    s = s.replace(/^アカウント「(.+)」を復元しました$/, 'Account \"$1\" restored');
    s = s.replace(/^「(.+)」を削除しますか？\nアカウントの選択と、新しい担当者・メンバーの候補から外れます。既存のタスクやコメントはそのまま残り、あとから復元できます。$/,
      'Delete \"$1\"?\nIt will be removed from the account selector and from the candidates for new assignees and members. Existing tasks and comments are kept, and you can restore it later.');

    // UI コンテンツ関連
    s = s.replace(/完了済みプロジェクト（(\d+)件）/g, 'Archived Projects ($1)');
    s = s.replace(/(\d+) 進行中 \/ (\d+) 完了/g, '$1 Active / $2 Archived');
    s = s.replace(/(\d+)件のアクティビティ/g, '$1 activities');
    s = s.replace(/ — (\d+)件のアクティビティ$/, ' — $1 activities');
    s = s.replace(/(\d{4})\/(\d+)月/g, function(_, year, month) {
      return (MONTHS_EN[parseInt(month, 10) - 1] || month) + ' ' + year;
    });
    // バーンダウン マイルストーン期間ラベル（例: "📅 高優先度対応 の期間 (3/10 – 6/9)"）
    s = s.replace(/^📅 (.+) の期間 \((.+)\)$/, '📅 $1 ($2)');
    s = s.replace(/^(\d{4})年のアクティビティ$/, 'Activities ($1)');
    s = s.replace(/^(\d{4})年 最長連続$/, 'Longest Streak ($1)');
    // 年ナビゲーションの「2025年」ラベル
    s = s.replace(/^(\d{4})年$/, '$1');
    // アクティビティ詳細ヘッダー（例: "2025-06-09 — 3件のアクティビティ"）
    s = s.replace(/^(\d{4}-\d{2}-\d{2}) &nbsp;—&nbsp; (\d+)件のアクティビティ$/, '$1 &nbsp;—&nbsp; $2 activities');
    // ファイル添付トースト
    s = s.replace(/^(\d+)件のファイルを保存中\.\.\.$/, 'Saving $1 file(s)...');
    s = s.replace(/^(\d+)件のファイルを添付しました$/, '$1 file(s) attached');
    s = s.replace(/^(.+) の添付に失敗: (.+)$/, 'Attachment failed for $1: $2');
    s = s.replace(/^(⚠ )?期限:\s*(\d{4}\/\d+\/\d+)/g, '$1Due: $2');
    // 期限の相対表示・進捗率の説明（v1.4.3）
    s = s.replace(/^(\d+)日超過$/, (m, n) => (n === '1' ? '1 day overdue' : n + ' days overdue'));
    s = s.replace(/^あと(\d+)日$/, (m, n) => (n === '1' ? '1 day left' : n + ' days left'));
    s = s.replace(/^完了 (\d+)\/(\d+)件・(\d+)\/(\d+)SP$/, 'Done $1/$2 tasks · $3/$4 SP');
    s = s.replace(/^完了 (\d+)\/(\d+)件$/, 'Done $1/$2 tasks');
    s = s.replace(/^SP未設定 (\d+)件を平均 ([\d.]+)SP で換算$/, '$1 task(s) without SP counted as the average $2 SP');
    s = s.replace(/^担当: (.+)$/, 'Assignee: $1');   // メンション一覧（v1.4.4）
    // v1.4.5：詳細パネルの残り・消化率、取り消しトースト、ライブラリ未読込の案内
    s = s.replace(/^残り ([\d.]+)h・消化率 (\d+)%$/, 'Left $1h · Used $2%');
    s = s.replace(/^見積を ([\d.]+)h 超過・消化率 (\d+)%$/, 'Over estimate by $1h · Used $2%');
    s = s.replace(/^#(\d+) を完了にしました$/, '#$1 marked as done');
    s = s.replace(/^最終更新: (.+)$/, 'Last updated: $1');   // Wikiのツールバー
    s = s.replace(/^#(\d+) を「(.+)」に戻しました$/, (m, n, lab) => '#' + n + ' moved back to "' + (DICT[lab] || lab) + '"');
    s = s.replace(/^(\S+) を読み込めませんでした。ネットワークに接続できない環境では、taskflowzero\.html と同じフォルダに (\S+) を置いてください（READMEの「オフライン環境」を参照）$/,
      'Could not load $1. If there is no network access, put $2 in the same folder as taskflowzero.html (see "Offline" in the README).');
    s = s.replace(/^編集済み (.+)$/, 'Edited $1');
    s = s.replace(/^今日 (\d+:\d+)$/, 'Today $1');
    // フォルダ履歴の「アクセス許可あり · 今日 08:47」などの複合文字列
    s = s.replace(/^(✅ アクセス許可あり|🔑 許可が必要) · (.+)$/, (_, status, date) => t(status) + ' · ' + t(date));
    s = s.replace(/(\d+)日前/g, '$1 days ago');
    s = s.replace(/^(\d+)件すべて選択済み$/, 'All $1 selected');
    s = s.replace(/^未選択: (\d+)件$/, '$1 unselected');
    s = s.replace(/^(\d+)\/(\d+)完了$/, '$1/$2 Done');
    s = s.replace(/^(\d+) \/ (\d+) 完了 \((.+)\)$/, '$1 / $2 Done ($3)');
    s = s.replace(/^リンク先のタスクを表示するには、<br><strong style="color:var\(--accent2\)">(.+)<\/strong> フォルダを選択する必要があります。$/, 'To view the linked task, you need to select the <br><strong style="color:var(--accent2)">$1</strong> folder.');
    s = s.replace(/見積 ([\d.]+)h/g, 'Est $1h').replace(/実績 ([\d.]+)h/g, 'Act $1h');
    s = s.replace(/^(\d+) × (\d+) の表$/, '$1 × $2 Table');
    // 設定 → 添付ファイル（v1.2.2）
    s = s.replace(/^(\d+)件・(.+)$/, '$1 file(s) · $2');
    s = s.replace(/^最終スキャン：(.+)$/, 'Last scan: $1');
    s = s.replace(/^P(\d+)（所属プロジェクト不明）$/, 'P$1 (unknown project)');
    s = s.replace(/^ほか(\d+)件$/, '+$1 more');
    s = s.replace(/^🗑 選択した(\d+)件（(.+)）をゴミ箱へ移動$/, '🗑 Move $1 selected ($2) to Trash');
    s = s.replace(/^♻️ 選択した(\d+)件（(.+)）を元に戻す$/, '♻️ Restore $1 selected ($2)');
    s = s.replace(/^スキャンに失敗しました: (.+)$/, 'Scan failed: $1');
    s = s.replace(/^ゴミ箱への移動に失敗しました: (.+)$/, 'Failed to move to Trash: $1');
    s = s.replace(/^元に戻せませんでした: (.+)$/, 'Could not restore: $1');
    s = s.replace(/^ゴミ箱を空にできませんでした: (.+)$/, 'Could not empty the Trash: $1');
    s = s.replace(/^(\d+)件をゴミ箱へ移動しました(?:（(\d+)件は直前の確認で参照が見つかったため移動していません）)?(?:（(\d+)件は失敗しました）)?$/,
      (m, n, sk, fl) => n + ' file(s) moved to Trash' + (sk ? ' (' + sk + ' not moved: a reference was found in the last check)' : '') + (fl ? ' (' + fl + ' failed)' : ''));
    s = s.replace(/^(\d+)件を元に戻しました(?:（(\d+)件は同名のファイルが元の場所にあるため戻していません）)?(?:（(\d+)件は失敗しました）)?$/,
      (m, n, ex, fl) => n + ' file(s) restored' + (ex ? ' (' + ex + ' not restored: a file with the same name exists)' : '') + (fl ? ' (' + fl + ' failed)' : ''));
    s = s.replace(/^(\d+)件（(.+)）をゴミ箱へ移動します。\nファイルは files\/_trash に残るので、あとから元に戻せます。$/, 'Move $1 file(s) ($2) to the Trash.\nThe files stay in files/_trash, so you can restore them later.');
    s = s.replace(/^ゴミ箱の(\d+)件（(.+)）を完全に削除します。\nこの操作は元に戻せません。$/, 'Permanently delete $1 file(s) ($2) in the Trash.\nThis cannot be undone.');

    // アカウント切替トースト（v1.1.25）
    s = s.replace(/^「(.+)」に切り替えました$/, 'Switched to "$1"');

    // マイタスク・アクティビティタイムライン（v1.1.18〜）
    s = s.replace(/^▼ すべて展開 \((\d+)件\)$/, '▼ Expand All ($1)');
    s = s.replace(/^(\d{1,2}:\d{2})〜(\d{1,2}:\d{2})の(\d+)件 (▲ 閉じる|▼ 展開)$/, (m, t1, t2, n, btn) => {
      return `${t1}\u2013${t2} (${n}) ${btn === '▲ 閉じる' ? '▲ Collapse' : '▼ Expand'}`;
    });

    // 汎用カウンター
    s = s.replace(/^(\d+)日$/, '$1 days');
    s = s.replace(/(\d+)件/g, '$1');

    // ── いいね・ブックマーク ──────────────────────────────────
    // マイタスクタブボタン「❤️ いいね」（アイコンは可変なので末尾の日本語部分を置換）
    s = s.replace(/^(.+)\s+いいね$/, '$1 Likes');
    // サマリーバーの件数ラベル「❤️ / 2025年」「❤️ 全期間」「🔖 全期間」
    s = s.replace(/^(.+)\s+\/\s+(\d{4})年$/, '$1 / $2');
    s = s.replace(/^(.+)\s+全期間$/, '$1 All time');
    // いいねツールチップ「いいね (3): Alice, Bob」
    s = s.replace(/^いいね \((\d+)\): (.+)$/, 'Liked ($1): $2');
    // 空メッセージ
    s = s.replace(/^(\d{4})年に受け取った(.+)はありません$/, 'No $2 received in $1');
    s = s.replace(/^(.+)した項目はありません$/, 'No items $1d');
    s = s.replace(/^(.+)したタスク・コメントはありません$/, 'No bookmarked tasks or comments');

    // ── プロジェクトのエクスポート / インポート（v1.1.7〜） ──
    s = s.replace(/^プロジェクトをエクスポートしました（添付ファイル (\d+)件を含む）$/, 'Project exported (including $1 attachment(s))');
    s = s.replace(/^エクスポートに失敗しました: (.+)$/, 'Export failed: $1');
    s = s.replace(/^ZIPファイルの読み込みに失敗しました: (.+)$/, 'Failed to read ZIP file: $1');
    s = s.replace(/^添付ファイルの書き込みに失敗しました: (.+)$/, 'Failed to write attachment files: $1');
    // 「"名前" をインポートしました（P番号）」（末尾に添付ファイル件数が付く場合あり）
    s = s.replace(/^「(.+)」をインポートしました（P(\d+)）(?:（添付ファイル (\d+)件を含む）)?$/,
      (_, name, num, count) => `"${name}" imported (P${num})` + (count ? ` (including ${count} attachment(s))` : ''));

    return s;
  }

  // ── グローバル翻訳関数 ────────────────────────────────
  const t = (key) => {
    if (_lang === 'ja' || !key) return key;
    if (DICT[key]) return DICT[key];
    const dyn = translateDynamic(key);
    return dyn !== key ? dyn : key;
  };

  // ── アクティビティ翻訳パターンと関数 ────────────────────────
  // タスク詳細やマイタスクなど、後続のHTML要素（実行者のタグやタスク名のサフィックス）が
  // 付与されている場合でも正しく先頭部分だけを置換できるよう、.replace(re, replacer) を使用します
  const ACTIVITY_PATTERNS = [
    [/^親タスクを (<b>.+?<\/b>) に設定/, 'Set parent task to $1'],
    [/^子タスクに (<b>.+?<\/b>) を追加/, 'Added child task $1'],
    [/^子タスク (<b>.+?<\/b>) を追加/, 'Added child task $1'],
    [/^親タスク (<b>.+?<\/b>) を解除/, 'Removed parent task $1'],
    [/^親タスクを解除/, 'Removed parent task'],
    [/^子タスク (<b>.+?<\/b>) を外した/, 'Removed child task $1'],
    [/^親タスクが削除されたため、親なしになりました/, 'The parent task was deleted; this task now has no parent'],
    [/^ステータスを (<b>.+?<\/b>) → (<b>.+?<\/b>) に変更/, 'Changed status from $1 to $2'],
    [/^担当者を (<b>.+?<\/b>) に変更（元: (<b>.+?<\/b>)）/, 'Changed assignee to $1 (was $2)'],
    [/^担当者を (<b>.+?<\/b>) に変更/, 'Changed assignee to $1'],
    [/^担当者を解除（元: (<b>.+?<\/b>)）/, 'Removed assignee (was $1)'],
    [/^期限を (<b>.+?<\/b>) → (<b>.+?<\/b>) に変更/, 'Changed due date from $1 to $2'],
    [/^優先度を (<b>.+?<\/b>) → (<b>.+?<\/b>) に変更/, (m, a, b) => {
      const trans = s => s.replace(/高/, 'High').replace(/低/, 'Low').replace(/未設定/, 'Not set');
      return `Changed priority from ${trans(a)} to ${trans(b)}`;
    }],
    [/^詳細内容を更新/, 'Updated description'],
    [/^チェックリストに追加: (<b>.+?<\/b>)/, 'Added to checklist: $1'],
    [/^チェックリスト削除: (<b>.+?<\/b>)/, 'Removed from checklist: $1'],
    [/^(<b>.+?<\/b>) にチェックを付けた/, 'Checked $1'],
    [/^(<b>.+?<\/b>) のチェックを外した/, 'Unchecked $1'],
    // 以下はマイタスク固有
    [/^新しいタスクを作成しました$/, 'Created a new task'],
    [/^タスク完了: (<b>.+?<\/b>)/, 'Task completed: $1'],
    [/^タスク作成: (<b>.+?<\/b>)/, 'Task created: $1'],
    [/^コメント投稿: &ldquo;(.*?)&rdquo;/, 'Posted comment: &ldquo;$1&rdquo;'],
    [/^工数記録: (.+?)(?= — |<|$)/, (match, p1) => {
      return 'Logged hours: ' + p1.replace(/見積/g, 'Est').replace(/実績/g, 'Act').replace(/（/g, ' (').replace(/）/g, ')');
    }]
  ];

  function translateActivityText(html) {
    if (!html) return html;
    let original = html.trim();
    for (const [re, replacer] of ACTIVITY_PATTERNS) {
      if (re.test(original)) {
        return original.replace(re, replacer);
      }
    }
    return html;
  }

  function translateActivityNodes() {
    if (_lang === 'ja') return;

    // タスク詳細パネル内のアクティビティ
    document.querySelectorAll('.activity-text').forEach(el => {
      el.innerHTML = translateActivityText(el.innerHTML);
    });

    // マイタスクのアクティビティ詳細用（タイムライン表示: .activity-timeline-text 内のテキスト）
    document.querySelectorAll('.activity-timeline-text').forEach(el => {
      el.innerHTML = translateActivityText(el.innerHTML);
    });

    // アクティビティ詳細ヘッダー「2025-06-09 — 3件のアクティビティ」
    document.querySelectorAll('[data-activity-header]').forEach(el => {
      el.innerHTML = translateDynamic(el.innerHTML.trim());
    });

    // プロジェクト別実績テーブルヘッダー
    document.querySelectorAll('[data-proj-perf-header]').forEach(el => {
      el.textContent = t(el.textContent.trim());
    });

    const EMPTY_MSGS = {
      'コメントはまだありません':     'No comments yet',
      'アクティビティはまだありません': 'No activity yet',
      'まだ履歴がありません':          'No history yet',
    };
    document.querySelectorAll('#comment-list > div').forEach(el => {
      const text = el.textContent.trim();
      if (EMPTY_MSGS[text]) el.textContent = EMPTY_MSGS[text];
    });
  }

  // ── グローバル関数のフック（ネイティブダイアログとグラフ・Markdown対応）──
  if (_lang !== 'ja') {
    // Confirm / Prompt
    const origConfirm = window.confirm;
    window.confirm = function(msg) { return origConfirm(t(msg)); };

    const origPrompt = window.prompt;
    window.prompt = function(msg, def) { return origPrompt(t(msg), def); };

    // Toast
    if (typeof window.toast === 'function') {
      const origToast = window.toast;
      window.toast = function(msg, type) { origToast(t(msg), type); };
    }

    // Chart.js (バーンダウンチャート用)
    if (typeof window.Chart !== 'undefined') {
      const origChart = window.Chart;
      window.Chart = function(ctx, config) {
        if (config && config.data && config.data.datasets) {
          config.data.datasets.forEach(ds => {
            if (ds.label === '理想線') ds.label = 'Ideal';
            if (ds.label === '実績') ds.label = 'Actual';
          });
        }
        if (config && config.options?.scales?.y?.title?.text === 'ストーリーポイント') {
          config.options.scales.y.title.text = 'Story Points';
        }
        return new origChart(ctx, config);
      };
    }

    // Insert Markdown (insertMd) - プレースホルダーを翻訳
    if (typeof window.insertMd === 'function') {
      const origInsertMd = window.insertMd;
      window.insertMd = function(taId, before, after, placeholder) {
        origInsertMd(taId, before, after, t(placeholder));
      };
    }

    // Insert Table (insertTable) - ヘッダーの「列」を翻訳し、イベントを発火
    if (typeof window.insertTable === 'function') {
      window.insertTable = function(taId, cols, rows) {
        const ta = document.getElementById(taId);
        if (!ta || ta.style.display === 'none') return;
        const colWord = t('列');
        const header = '| ' + Array.from({length: cols}, (_, i) => `${colWord}${i + 1}`).join(' | ') + ' |';
        const sep    = '|' + Array(cols).fill('-----|').join('');
        const row    = '| ' + Array(cols).fill('  ').join(' | ') + ' |';
        const table  = '\n' + header + '\n' + sep + '\n' + Array(rows).fill(row).join('\n') + '\n';
        const s = ta.selectionStart;
        ta.value = ta.value.slice(0, s) + table + ta.value.slice(s);
        ta.setSelectionRange(s + table.length, s + table.length);
        ta.focus();
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      };
    }

    // 優先度バッジ（タスク詳細パネルのタイトル先頭）v1.1.7〜
    // title属性はJSで直接書き換えられ、MutationObserverでは検知できない（属性変更は監視対象外）ため、
    // 更新関数自体をラップして毎回翻訳をかけ直す。
    if (typeof window.updatePanelTitlePriorityBadge === 'function') {
      const origUpdateBadge = window.updatePanelTitlePriorityBadge;
      window.updatePanelTitlePriorityBadge = function() {
        origUpdateBadge();
        const badge = document.getElementById('panel-title-priority-badge');
        if (badge && badge.title) badge.title = t(badge.title);
      };
    }
  }

  // ── ユーザー入力領域は翻訳対象外にする ─────────────────────
  // コメント本文・タスク説明・Wiki本文・タスクタイトルなど、ユーザーが書いた内容は
  // UI文言と同じ文字列でも翻訳しない。対象を増やしたい場合は
  // USER_CONTENT_SELECTOR にセレクタを足すか、要素に data-no-translate を付ける。
  const USER_CONTENT_SELECTOR = [
    '.md-preview',        // コメント / タスク説明 / マイタスク説明 / コメントプレビュー
    '#wiki-preview',      // Wiki本文
    '.task-title-text',   // カード・リストのタスクタイトル
    'textarea', 'input', '[contenteditable="true"]',
    '[data-no-translate]'
  ].join(',');
  // ユーザー入力領域の内側にあるが、実際はUI文言のもの（翻訳を継続する）
  const UI_IN_USER_CONTENT_SELECTOR = '.wiki-empty';

  function isUserContent(el) {
    if (!el || typeof el.closest !== 'function') return false;
    const hit = el.closest(USER_CONTENT_SELECTOR);
    if (!hit) return false;
    const ui = el.closest(UI_IN_USER_CONTENT_SELECTOR);
    return !(ui && hit.contains(ui));
  }

  // ── テキストノードを再帰的に翻訳 ─────────────────────────
  function translateNode(node) {
    if (_lang === 'ja') return;
    if (node.nodeType === Node.TEXT_NODE) {
      if (isUserContent(node.parentElement)) return;
      const original = node.textContent;
      const trimmed  = original.trim();
      if (!trimmed) return;
      
      let translated = t(trimmed);
      // ボタンのラベルが「絵文字 + <span class="btn-label">文言</span>」の形になっている場合、
      // 文言だけでは辞書（'📂 フォルダ変更' のように絵文字付きのキー）に一致しないため、
      // 直前の絵文字を付けた形で先に引き、一致すれば絵文字を除いた訳語を使う
      const labelEl = node.parentElement;
      if (labelEl && labelEl.classList && labelEl.classList.contains('btn-label')) {
        const prev = labelEl.previousSibling;
        const icon = prev && prev.nodeType === Node.TEXT_NODE ? prev.textContent.trim() : '';
        if (icon) {
          const full = t(icon + ' ' + trimmed);
          if (full !== icon + ' ' + trimmed && full.indexOf(icon + ' ') === 0) {
            translated = full.slice(icon.length + 1);
          }
        }
      }
      if (translated !== trimmed) {
        node.textContent = original.replace(trimmed, translated);
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      // placeholder / title はUI文言なので、input / textarea（ユーザー入力領域として除外される要素）でも翻訳する
      if (node.placeholder) node.placeholder = t(node.placeholder);
      if (node.title) node.title = t(node.title.trim());
      if (isUserContent(node)) {
        // ユーザー入力領域は丸ごとスキップ。ただし内側のUI文言（空のWiki表示など）だけは翻訳する
        node.querySelectorAll(UI_IN_USER_CONTENT_SELECTOR).forEach(translateNode);
        return;
      }
      if (node.placeholder) node.placeholder = t(node.placeholder);
      if (node.title) node.title = t(node.title.trim());
      node.childNodes.forEach(translateNode);
    }
  }

  // ── innerHTML に <strong> 等のタグが混在し、translateNode（テキストノード単位）
  //    では拾いきれないブロックをまとめて置換する。translateAll() と
  //    MutationObserver の両方から呼べるよう独立関数化。
  //    translateNode より先に実行しないと strong 内が翻訳済みになり条件がfalseになる
  function applySpecialCaseHtmlBlocks() {
    const subtitle = document.querySelector('.loader-subtitle');
    if (subtitle && subtitle.innerHTML.includes('データを保存するフォルダ')) {
      subtitle.innerHTML = 'Open a folder to store your data, or<br>create a new one.<br>Changes are auto-saved per project.';
    }

    // ハッシュ付きリンクから来た場合の案内サブテキスト（#sample-P3-1 等）
    // 例: リンク先のタスクを表示するには、<br><strong style="color:var(--accent2)">sample</strong> フォルダを選択する必要があります。
    if (subtitle) {
      const m = subtitle.innerHTML.match(
        /^リンク先のタスクを表示するには、<br><strong style="color:var\(--accent2\)">(.+?)<\/strong> フォルダを選択する必要があります。$/
      );
      if (m) {
        subtitle.innerHTML = `To view the linked task, you need to select the <br><strong style="color:var(--accent2)">${m[1]}</strong> folder.`;
      }
    }

    // 全体検索：0件のときのメッセージ（キーワードのspanはそのまま残す）
    const noHit = document.getElementById('global-search-nohit');
    if (noHit) {
      const mh = noHit.innerHTML.match(/^「(<span[^>]*>[\s\S]*<\/span>)」に一致する情報は見つかりませんでした$/);
      if (mh) noHit.innerHTML = `No results found for \u201c${mh[1]}\u201d`;
    }

    const wi = document.querySelector('.welcome-info');
    if (wi && wi.innerHTML.includes('フォルダ履歴')) {
      wi.innerHTML =
        '💡 <strong>Chrome / Edge</strong>: Please use Chrome or Edge.<br>' +
        '<strong>Folder History</strong>: Instantly restore previously opened folders<br>' +
        '<strong>Open Another Folder</strong>: Select and open a shared folder<br>' +
        '<strong>New File</strong>: Create a file by specifying a storage location (shared folder)';
    }

    // ハッシュ付きリンクから来た場合の上部バナー
    // 例: <strong>sample</strong> フォルダへのリンクから来ています。<br>下の履歴または「別のフォルダを開く」から <strong>sample</strong> を選択してください。
    const bannerText = document.getElementById('hash-folder-banner-text');
    if (bannerText) {
      const m2 = bannerText.innerHTML.match(
        /^<strong>(.+?)<\/strong> フォルダへのリンクから来ています。<br>下の履歴または「別のフォルダを開く」から <strong>(.+?)<\/strong> を選択してください。$/
      );
      if (m2) {
        bannerText.innerHTML = `You followed a link to the <strong>${m2[1]}</strong> folder.<br>Select <strong>${m2[2]}</strong> from history or "Open Another Folder".`;
      }
    }
  }

  function translateAll() {
    if (_lang === 'ja') return;

    applySpecialCaseHtmlBlocks();

    translateNode(document.body);

    injectGanttTodayCss();
    translateActivityNodes();
  }

  function injectGanttTodayCss() {
    if (document.getElementById('lang-gantt-today-css')) return;
    const style = document.createElement('style');
    style.id = 'lang-gantt-today-css';
    style.textContent = '.today-line::after { content: "Today" !important; }';
    document.head.appendChild(style);
  }

  let _observer = null;
  function startObserver() {
    if (_observer) _observer.disconnect();
    if (_lang === 'ja') return;
    _observer = new MutationObserver((mutations) => {
      let needsActivityTrans = false;
      // initFolderHistory() 等、非同期で後から書き込まれる innerHTML ブロックを検知するたびに再チェックする
      applySpecialCaseHtmlBlocks();
      mutations.forEach(m => {
        // characterData: textContent の直接変更（burndown-period-notice など）
        if (m.type === 'characterData') {
          const el = m.target.parentElement;
          if (el && el.id === 'burndown-period-notice') {
            const orig = m.target.textContent;
            const trans = translateDynamic(orig);
            if (trans !== orig) m.target.textContent = trans;
          }
          return;
        }
        m.addedNodes.forEach(n => {
          translateNode(n);
          // DOMに新しく追加された要素がアクティビティ関連ならフラグを立てる
          if (n.nodeType === Node.ELEMENT_NODE) {
            if (n.classList && (n.classList.contains('activity-detail-item') || n.classList.contains('activity-item') || n.classList.contains('activity-timeline-node'))) {
              needsActivityTrans = true;
            } else if (n.querySelector && (n.querySelector('.activity-detail-item') || n.querySelector('.activity-item') || n.querySelector('.activity-timeline-node') || n.querySelector('[data-activity-header]') || n.querySelector('[data-proj-perf-header]'))) {
              needsActivityTrans = true;
            } else if (n.hasAttribute && (n.hasAttribute('data-activity-header') || n.hasAttribute('data-proj-perf-header'))) {
              needsActivityTrans = true;
            }
          }
        });
      });
      if (needsActivityTrans) {
        translateActivityNodes();
      }
    });
    _observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function setLang(lang) {
    _lang = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    location.reload();
  }

  function injectLangButton() {
    if (document.getElementById('lang-toggle')) return;
    const btn = document.createElement('button');
    btn.id = 'lang-toggle';
    btn.style.cssText = [
      'background:var(--surface2);border:1px solid var(--border);',
      'color:var(--text);padding:5px 10px;border-radius:var(--radius);',
      'font-size:13px;cursor:pointer;font-family:inherit;',
      'display:flex;align-items:center;gap:5px;',
    ].join('');
    btn.innerHTML = _lang === 'ja'
      ? '🌐 <span class="btn-label">English</span>'
      : '🌐 <span class="btn-label">日本語</span>';
    btn.title = _lang === 'ja' ? 'Switch to English' : '日本語に切り替え';
    btn.onclick = () => setLang(_lang === 'ja' ? 'en' : 'ja');

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn && themeBtn.parentNode) {
      themeBtn.parentNode.insertBefore(btn, themeBtn);
    } else {
      btn.style.position = 'fixed';
      btn.style.top = '10px';
      btn.style.right = '10px';
      btn.style.zIndex = '9999';
      document.body.appendChild(btn);
    }
  }

  function earlyInject() {
    const loaderBtns = document.querySelector('.loader-card');
    if (loaderBtns && !document.getElementById('lang-toggle-loader')) {
      const btn = document.createElement('button');
      btn.id = 'lang-toggle-loader';
      btn.style.cssText = [
        'background:var(--surface2);border:1px solid var(--border);',
        'color:var(--muted);padding:5px 14px;border-radius:var(--radius);',
        'font-size:12px;cursor:pointer;font-family:inherit;margin-top:12px'
      ].join('');
      btn.textContent = _lang === 'ja' ? '🌐 Switch to English' : '🌐 日本語に切り替え';
      btn.onclick = () => setLang(_lang === 'ja' ? 'en' : 'ja');
      loaderBtns.appendChild(btn);
    }
  }

  function init() {
    injectLangButton();
    earlyInject();
    if (_lang !== 'ja') {
      translateAll();
      startObserver();
      if (window.TaskFlow) {
        window.TaskFlow.on('task-open', () => setTimeout(translateActivityNodes, 150));
        window.TaskFlow.on('task-save', () => setTimeout(translateActivityNodes, 50));
        window.TaskFlow.on('view-change', () => setTimeout(translateActivityNodes, 50));
      }
    }
  }

  if (window.TaskFlow) window.TaskFlow.on('ready', init);
  document.addEventListener('taskflow-ready', init);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      earlyInject();
      if (_lang !== 'ja') translateAll();
    });
  } else {
    earlyInject();
    if (_lang !== 'ja') {
      translateAll();
      startObserver();
    }
  }

  // 公開API
  window.TaskFlowLang = {
    get: () => _lang,
    set: setLang,
    t: t,
    addDict: (entries) => Object.assign(DICT, entries),
  };

})();