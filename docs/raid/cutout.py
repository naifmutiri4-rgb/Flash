"""يقص السيارة من خلفية صورتها الأولى (rembg + isnet) ويحفظها في cut/<رقم>.webp بخلفية شفافة."""
import io, json, os, re, sys, urllib.parse, urllib.request
from PIL import Image
from rembg import remove, new_session

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, "data.json"), encoding="utf-8"))
OUT = os.path.join(HERE, "cut")
os.makedirs(OUT, exist_ok=True)
S = new_session(os.environ.get("RMODEL", "birefnet-general-lite"))

urls = [c["img"].replace("-thumb.", ".") for c in D["cars"]] + [h["img"] for h in D["hero"]] + [o["img"] for o in D["offers"] if o.get("img")]
done = 0
for u in dict.fromkeys(urls):
    key = re.search(r"cars/(\d+)/([0-9a-f]{8})", u)
    name = "%s-%s.webp" % key.groups()
    dst = os.path.join(OUT, name)
    if os.path.exists(dst) and "--force" not in sys.argv:
        continue
    raw = urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(u, safe=":/"), headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read()
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    o = remove(im, session=S, post_process_mask=True)
    # keep only the biggest connected blob (the car in front), drop stray bits of other cars
    a = o.split()[3]
    import numpy as np, cv2
    m = (np.array(a) > 40).astype("uint8")
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    if n > 1:
        big = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
        keep = (lab == big).astype("uint8")
        keep = cv2.dilate(keep, np.ones((5, 5), np.uint8))
        a = Image.fromarray((np.array(a) * keep).astype("uint8"))
        o.putalpha(a)
    o = o.crop(o.getbbox())
    o.save(dst, "WEBP", quality=88, method=6)
    done += 1
    print(name, o.size)
print("done", done)
