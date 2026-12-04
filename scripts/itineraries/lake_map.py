"""The page's map: the live Google My Map "Lake District itineraries" (made by Scott in the CBH Google account, 1 Dec,
from lake-district-map-pins.csv), with the attractions numbered 1 to 10 to match the key beside it and our hotels in their
own colour. The key lists attractions only; towns are named on the map itself (Lee, 27 Nov)."""

# the My Map's own embed and view links (Share, Embed on my site); "&" written as "&amp;" in the HTML
EMBED = "https://www.google.com/maps/d/embed?mid=13QtCODL6BfrRtUCI6GSjJj6YQR3LqoA&ehbc=2E312F"
VIEW = "https://www.google.com/maps/d/viewer?mid=13QtCODL6BfrRtUCI6GSjJj6YQR3LqoA"

# the key's hotel pin is dark red, as on the My Map

# the attractions, in the order they are numbered on the My Map
STOPS = ["Orrest Head", "Windermere Lake Cruises", "Dove Cottage", "Hill Top", "Tarn Hows", "Loughrigg Terrace",
         "Castlerigg Stone Circle", "Keswick Launch", "Catbells", "Ashness Bridge"]


def live():
    # the live map, rounded like the photos and loaded only when scrolled to
    return (f'<div class="livemap"><iframe src="{EMBED.replace("&", "&amp;")}" title="Map of the Lake District itineraries: '
            f'the attractions numbered 1 to 10 and our three hotels" loading="lazy" '
            f'referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>')


def legend():
    rows = "".join(f'<li><b>{n}</b>{name}</li>' for n, name in enumerate(STOPS, 1))
    return (f'<div class="maplegend">'
            f'<ol>{rows}</ol><div class="hotels"><i></i><span>Our hotels: Low Wood Bay Resort &amp; Spa, Wild Boar Estate, Lake District Castle Inn Hotel &amp; Spa</span></div>'
            f'<a class="pill outline" href="{VIEW}" target="_blank" rel="noopener">Open in Google Maps</a></div>')


CSS = """.mapwrap{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:40px;align-items:start;margin-top:26px;text-align:left}
.livemap{aspect-ratio:3/4;border-radius:12px;overflow:hidden;border:1px solid #e4e2de;background:#e9eee4}.livemap iframe{width:100%;height:100%;border:0;display:block}
.maplegend ol{list-style:none;padding:0;margin:0 0 20px;columns:1}.maplegend li{display:flex;align-items:center;gap:14px;padding:8px 0;border-bottom:1px solid #e4e2de;font-size:16px}
.maplegend li b{flex:none;width:26px;height:26px;border-radius:50%;background:#C39E55;color:#1d1d1b;font-size:12px;display:flex;align-items:center;justify-content:center}
.maplegend .hotels{display:flex;gap:12px;align-items:flex-start;font-size:15px;color:#585858;margin-bottom:22px}.maplegend .hotels i{flex:none;width:16px;height:16px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#a52714;margin-top:4px;box-shadow:inset 0 0 0 4.5px #a52714,inset 0 0 0 9px #fff}
@media(max-width:900px){.mapwrap{grid-template-columns:1fr}.livemap{aspect-ratio:4/5}}"""
