"""Build Sources/Web/index.html from the new app (app/app.css + app/app.js)."""
import pathlib
here = pathlib.Path(__file__).parent
css = (here / "app" / "app.css").read_text(encoding="utf-8")
js = (here / "app" / "app.js").read_text(encoding="utf-8")
doc = ('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'
       '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">'
       '<meta name="color-scheme" content="dark light"><title>فلاش المالية</title>'
       '<style>' + css + '</style></head><body><div id="app"></div>'
       '<script>' + js + '</script></body></html>')
(here / "Sources" / "Web" / "index.html").write_text(doc, encoding="utf-8")
print("bundle ok", len(doc))
