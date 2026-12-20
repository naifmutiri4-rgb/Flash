# يجمع src/ في الملفين الجاهزين: python3 build.py
import json, re
css = open('src/wall.css').read().strip(); js = open('src/wall.js').read().rstrip(); html = open('src/wall.html').read().strip()
A = f'''<!-- =====================================================================
     فشار · وش نشوف الليلة؟  (نسخة HTML مخصص في سلة)
     الصق الملف كامل داخل قسم «HTML مخصص». الإعدادات والبيانات داخل <script> تحت.
     ===================================================================== -->
<style>
{css}
</style>
{html}
<script>
(function () {{
  'use strict';
{js}

  render(document.getElementById('fushar-wall'));
}})();
</script>
'''
open('fushar-wall.html', 'w').write(A)
B = open('src/inject.tpl.js').read().replace('/*@JS@*/', js).replace('/*@CSS@*/', json.dumps(css, ensure_ascii=False)).replace('/*@HTML@*/', json.dumps(html, ensure_ascii=False))
open('fushar-wall-inject.js', 'w').write(B)
arr = js[js.index('var POSTERS = ') + 14: js.index('];', js.index('var POSTERS = ')) + 1]
print('built')
