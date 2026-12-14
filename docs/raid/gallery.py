"""يسحب صور كل سيارة (معرض الصور) وصورة كل عرض من الموقع الحقيقي، ويحفظها في data.json."""
import json, os, re, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(HERE, "data.json")
D = json.load(open(P, encoding="utf-8"))


def get(url):
    u = urllib.parse.quote(url, safe=":/?=&%")
    req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})
    return urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "ignore")


gal = {}
for c in D["cars"]:
    m = re.search(r"uploads/cars/(\d+)/", c["img"])
    if not m:
        continue
    s = get(c["href"])
    seen = []
    for x in re.findall(r"uploads/cars/%s/([0-9a-f]+)(?:-thumb)?\.webp" % m.group(1), s):
        if x not in seen:
            seen.append(x)
    gal[c["href"]] = ["https://raidaltmyz.com/uploads/cars/%s/%s.webp" % (m.group(1), x) for x in seen]
    print(len(seen), c["title"])
D["gallery"] = gal

for o in D["offers"]:
    s = get(o["href"])
    i = s.find("سيارات العرض")
    imgs = re.findall(r"uploads/cars/(\d+)/([0-9a-f]+)-thumb\.webp", s[i:])
    o["img"] = "https://raidaltmyz.com/uploads/cars/%s/%s.webp" % imgs[0] if imgs else ""
    o["count"] = s[i:].count("احجزها")
    print(o["name"], o["count"], o["img"])

json.dump(D, open(P, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
