// ================================================================
//  plugin/plugin_loader.js  - TaskFlowZero プラグインローダー
//  プラグイン名は含みません（一覧は plugin_manifest.js を参照）。
//  通常このファイルを直接編集する必要はありません。
// ================================================================

(function () {
  'use strict';

  var base = (function () {
    var scripts = document.querySelectorAll('script[src]');
    for (var i = 0; i < scripts.length; i++) {
      var src = scripts[i].src;
      if (src.indexOf('plugin_loader.js') !== -1) {
        return src.substring(0, src.lastIndexOf('/') + 1);
      }
    }
    return 'plugin/';
  })();

  function loadNext(index) {
    var list = window.TFZ_PLUGIN_LIST || [];
    if (index >= list.length) return;
    var s = document.createElement('script');
    s.src = base + list[index];
    s.onload  = function () { loadNext(index + 1); };
    s.onerror = function () {
      console.warn('[plugin_loader.js] not found: ' + list[index]);
      loadNext(index + 1);
    };
    document.head.appendChild(s);
  }

  loadNext(0);
})();
