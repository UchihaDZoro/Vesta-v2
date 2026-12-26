import json, math, sys, heapq
src, outdir = sys.argv[1], sys.argv[2]
d = json.load(open(src, encoding="utf8"))["elements"]
W, H = 1600, 1000
lon0, lon1 = 77.2060, 77.2300
k = math.cos(math.radians(28.631))
latspan = (lon1 - lon0) * k / (W / H)
lat0, lat1 = 28.631 - latspan / 2, 28.631 + latspan / 2
def P(lat, lon): return ((lon - lon0) / (lon1 - lon0) * W, (lat1 - lat) / (lat1 - lat0) * H)
def pts(e): return [P(g["lat"], g["lon"]) for g in e.get("geometry", [])]
def path(ps, close=False):
    if not ps: return ""
    s = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in ps)
    return s + ("Z" if close else "")

ROAD = {"motorway":(16,"#3b4d63"),"trunk":(14,"#3b4d63"),"primary":(12,"#35475c"),"secondary":(9,"#30404f"),"tertiary":(7,"#2c3a48"),
        "residential":(4.5,"#27333f"),"unclassified":(4.5,"#27333f"),"living_street":(4,"#27333f"),"service":(2.6,"#242f3a"),
        "pedestrian":(3,"#24303b"),"footway":(1.4,"#222c36"),"path":(1.2,"#222c36"),"cycleway":(1.2,"#222c36")}
order = ["footway","path","cycleway","service","pedestrian","living_street","unclassified","residential","tertiary","secondary","primary","trunk","motorway"]
layers = {"park":[], "water":[], "bld":[], "rail":[]}
roads = {k2: [] for k2 in ROAD}
labels = {}
graph = {}
def add_edge(a, b, w, cls):
    graph.setdefault(a, []).append((b, w, cls)); graph.setdefault(b, []).append((a, w, cls))
nodepos = {}
for e in d:
    t = e.get("tags", {})
    ps = pts(e)
    if "building" in t: layers["bld"].append(path(ps, True))
    elif t.get("leisure") in ("park","garden") or t.get("landuse") in ("grass","recreation_ground"): layers["park"].append(path(ps, True))
    elif t.get("natural") == "water": layers["water"].append(path(ps, True))
    elif t.get("railway") == "rail": layers["rail"].append(path(ps))
    elif "highway" in t and t["highway"] in ROAD:
        cls = t["highway"]
        roads[cls].append(path(ps))
        nm = t.get("name")
        if nm and cls in ("primary","secondary","trunk","tertiary") and len(ps) > 3:
            L = sum(math.dist(ps[i], ps[i+1]) for i in range(len(ps)-1))
            if L > labels.get(nm, (0,))[0]: labels[nm] = (L, ps)
        nodes = e.get("nodes", [])
        for i in range(len(ps) - 1):
            a, b = nodes[i], nodes[i+1]
            nodepos[a], nodepos[b] = ps[i], ps[i+1]
            add_edge(a, b, math.dist(ps[i], ps[i+1]), cls)

def nearest(x, y):
    return min((n for n in nodepos if graph.get(n)), key=lambda n: math.dist(nodepos[n], (x, y)))
def route(a, b, cost):
    dist = {a: 0}; prev = {}; q = [(0, a)]
    while q:
        c, n = heapq.heappop(q)
        if n == b: break
        if c > dist[n]: continue
        for m, w, cls in graph[n]:
            nc = c + cost(w, cls)
            if nc < dist.get(m, 1e18): dist[m] = nc; prev[m] = n; heapq.heappush(q, (nc, m))
    out = [b]
    while out[-1] != a: out.append(prev[out[-1]])
    return [nodepos[n] for n in reversed(out)]
A = nearest(*P(float(sys.argv[3]), float(sys.argv[4]))); B = nearest(*P(float(sys.argv[5]), float(sys.argv[6])))
drive = {"motorway","trunk","primary","secondary","tertiary","residential","unclassified","living_street","service","pedestrian","footway","path"}
fast = route(A, B, lambda w, c: w if c in drive else w * 3)
main = {"primary": 1, "trunk": 1, "secondary": 1.1, "tertiary": 1.6}
safe = route(A, B, lambda w, c: w * main.get(c, 6))
def simplify(ps, tol=1.5):
    out = [ps[0]]
    for p in ps[1:]:
        if math.dist(p, out[-1]) > tol: out.append(p)
    return out
fast, safe = simplify(fast), simplify(safe)
L = lambda ps: sum(math.dist(ps[i], ps[i+1]) for i in range(len(ps)-1))

lab = sorted(labels.items(), key=lambda kv: -kv[1][0])[:9]
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W*2}" height="{H*2}">',
       f'<rect width="{W}" height="{H}" fill="#151c24"/>',
       '<g fill="#17302a">' + "".join(f'<path d="{p}"/>' for p in layers["park"]) + '</g>',
       '<g fill="#0f2a33">' + "".join(f'<path d="{p}"/>' for p in layers["water"]) + '</g>',
       '<g fill="#1e2832" stroke="#26323d" stroke-width="0.6">' + "".join(f'<path d="{p}"/>' for p in layers["bld"]) + '</g>',
       '<g fill="none" stroke="#33404c" stroke-width="2" stroke-dasharray="6 4">' + "".join(f'<path d="{p}"/>' for p in layers["rail"]) + '</g>']
for cls in order:
    w, c = ROAD[cls]
    if roads[cls]: svg.append(f'<g fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round">' + "".join(f'<path d="{p}"/>' for p in roads[cls]) + '</g>')
for i, (nm, (_, ps)) in enumerate(lab):
    pid = f"l{i}"
    seg = ps if ps[0][0] < ps[-1][0] else list(reversed(ps))
    svg.append(f'<path id="{pid}" d="{path(seg)}" fill="none"/><text font-family="Arial, sans-serif" font-size="13" fill="#8a97a6" letter-spacing="0.6" dy="4.5"><textPath href="#{pid}" startOffset="50%" text-anchor="middle">{nm}</textPath></text>')
svg.append('</svg>')
open(f"{outdir}/basemap.svg", "w", encoding="utf8").write("".join(svg))
json.dump({"w": W, "h": H, "fast": [[round(x,1), round(y,1)] for x,y in fast], "safe": [[round(x,1), round(y,1)] for x,y in safe],
           "fastLen": round(L(fast)), "safeLen": round(L(safe)), "labels": [n for n,_ in lab]}, open(f"{outdir}/routes.json", "w"))
print(len(layers["bld"]), "buildings", len(fast), len(safe), round(L(fast)), round(L(safe)), [n for n,_ in lab])
