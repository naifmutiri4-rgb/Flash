"""Build Sources/Web/index.html = finance page (artifact fragment) + local runtime shim."""
import pathlib
here = pathlib.Path(__file__).parent
page = (here.parent / "flash-finance" / "index.html").read_text(encoding="utf-8")
shim = (here / "shim.js").read_text(encoding="utf-8")
doc = ('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'
       '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
       '<script>' + shim + '</script></head><body style="margin:0;background:#0B0A12">' + page + '</body></html>')
(here / "Sources" / "Web" / "index.html").write_text(doc, encoding="utf-8")
print("bundle ok", len(doc))
