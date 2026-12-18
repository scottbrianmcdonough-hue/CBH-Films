"""The Yorkshire page's map. There is no Google My Map yet: Scott makes one in the CBH Google account from
yorkshire-map-pins.csv (as the Lake District's, 1 Dec), then its embed and view links go in EMBED and VIEW and the live
map replaces the placeholder. Attractions are numbered 1 to 8 to match the key; towns named on the map itself (Lee)."""

EMBED = ""  # the My Map's embed link, once made (Share, Embed on my site)
VIEW = ""  # and its view link

# the attractions, in the order they are numbered on the My Map, with where to drop each pin (the CSV)
STOPS = [
    ("The Piece Hall", 53.7232, -1.8566),
    ("Hardcastle Crags", 53.7663, -2.0367),
    ("Brontë Parsonage Museum", 53.8302, -1.9573),
    ("Yorkshire Sculpture Park", 53.6143, -1.5687),
    ("The Hepworth Wakefield", 53.6773, -1.4930),
    ("National Coal Mining Museum for England", 53.6440, -1.6146),
    ("Whitby Abbey", 54.4883, -0.6080),
    ("Roseberry Topping", 54.5050, -1.1074),
]
HOTELS = [
    ("Holdsworth House Hotel", 53.7440, -1.8770),
    ("Waterton Park Hotel & Spa", 53.6480, -1.4640),
    ("Gisborough Hall", 54.5390, -1.0420),
]


def csv():
    rows = ["name,type,latitude,longitude"]
    rows += [f'"{n}",attraction {i},{la},{lo}' for i, (n, la, lo) in enumerate(STOPS, 1)]
    rows += [f'"{n}",hotel,{la},{lo}' for n, la, lo in HOTELS]
    return "\n".join(rows) + "\n"


def live():
    if EMBED:
        return (f'<div class="livemap"><iframe src="{EMBED.replace("&", "&amp;")}" title="Map of the Yorkshire itineraries: '
                f'the attractions numbered 1 to 8 and our three hotels" loading="lazy" '
                f'referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>')
    # until the My Map exists: a quiet placeholder the same size, so the layout reads as it will
    return ('<div class="livemap mapsoon"><span>Google My Map to come<small>Made from yorkshire-map-pins.csv, '
            'as the Lake District map</small></span></div>')


def legend():
    rows = "".join(f'<li><b>{n}</b>{name}</li>' for n, (name, _, _) in enumerate(STOPS, 1))
    link = f'<a class="pill outline" href="{VIEW}" target="_blank" rel="noopener">Open in Google Maps</a>' if VIEW else ""
    return (f'<div class="maplegend">'
            f'<ol>{rows}</ol><div class="hotels"><i></i><span>Our hotels: Holdsworth House Hotel, Waterton Park Hotel &amp; Spa, Gisborough Hall</span></div>'
            f'{link}</div>')


CSS = """.mapwrap{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:40px;align-items:start;margin-top:26px;text-align:left}
.livemap{aspect-ratio:3/4;border-radius:12px;overflow:hidden;border:1px solid #e4e2de;background:#e9eee4}.livemap iframe{width:100%;height:100%;border:0;display:block}
.mapsoon{display:flex;align-items:center;justify-content:center;text-align:center;color:#6b6b6b;font-size:18px}.mapsoon small{display:block;font-size:13px;margin-top:6px}
.maplegend ol{list-style:none;padding:0;margin:0 0 20px;columns:1}.maplegend li{display:flex;align-items:center;gap:14px;padding:8px 0;border-bottom:1px solid #e4e2de;font-size:16px}
.maplegend li b{flex:none;width:26px;height:26px;border-radius:50%;background:#C39E55;color:#1d1d1b;font-size:12px;display:flex;align-items:center;justify-content:center}
.maplegend .hotels{display:flex;gap:12px;align-items:flex-start;font-size:15px;color:#585858;margin-bottom:22px}.maplegend .hotels i{flex:none;width:16px;height:16px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#a52714;margin-top:4px;box-shadow:inset 0 0 0 4.5px #a52714,inset 0 0 0 9px #fff}
@media(max-width:900px){.mapwrap{grid-template-columns:1fr}.livemap{aspect-ratio:4/5}}"""
