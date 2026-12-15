"""Yorkshire itinerary page mock-up, built the same way as the Lake District page (build_lake_page_site.py, all its
rounds of notes from Lee, Bianca and Scott carried over: big Day headings, each day's list on one side and its photos on
the other, durations with clock times, a tip only where it helps, attractions on the page, top tips with icons, FAQs as
people ask an AI assistant, a comparison table, More itineraries and More inspiration).

Yorkshire is big, so the one night stays in West Yorkshire (Halifax, Hebden Bridge, Haworth) and the two nights go
from the Wakefield countryside to the North York Moors and the coast, as the Lake District's went south then north.
Hotel names follow the CBH films' labels; their place lines and page links still need checking against each hotel's
CBH page (the site's pages couldn't be read from here). Facts to check are listed in the hand over note.
"""
import base64, html as htmllib, json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import yorkshire_map as region_map

IMG = pathlib.Path(sys.argv[1])
LOGO = pathlib.Path(sys.argv[2])
OUT = pathlib.Path(sys.argv[3])


def img(name):
    return "data:image/jpeg;base64," + base64.b64encode((IMG / f"{name}.jpg").read_bytes()).decode()


logo = "data:image/svg+xml;base64," + base64.b64encode(LOGO.read_bytes()).decode()


LICENCES = {"CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
            "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/"}


def fig(name, cap, credit="", alt=""):
    # the caption can be playful; the alt text stays a plain description of the photo (for screen readers and search);
    # a Creative Commons credit links its licence, as CC BY-SA asks
    for lic, url in LICENCES.items():
        credit = credit.replace(lic, f'<a href="{url}" target="_blank" rel="noopener">{lic}</a>')
    c = f'<span class="credit">{credit}</span>' if credit else ""
    return f'<figure><img src="{img(name)}" alt="{alt or cap}"><figcaption>{cap}{c}</figcaption></figure>'


# ------------------------------------------------------------------ itineraries

def stop(when, allow, title, body, tip=""):
    # round 2: a clock time beside the duration (Bianca: AI answers give exact timings; Lee: durations), as one quiet
    # line; a tip only on the stops where it really helps (Scott: "too much going on ... keep it clean and simple")
    when = re.sub(r"(\d)(am|pm)$", lambda m: f"{m.group(1)} {m.group(2).upper()}", when)  # 9:30am -> 9:30 AM
    timing = " · ".join(x for x in (when, allow) if x)
    w = f'<div class="when">{timing}</div>' if timing else ""
    t = f'<p class="localtip"><b>Tip</b> {tip}</p>' if tip else ""
    return f'<div class="stop"><h4>{title}</h4>{w}<p>{body}</p>{t}</div>'


def leg(text):
    # the journey between two stops
    return f'<div class="leg">{text}</div>'


def group(label, stops):
    return f'<div class="group"><div class="tag">{label}</div>{stops}</div>'


def day(anchor, n, title, groups, figs, flip=False):
    return (f'<div class="day{" flip" if flip else ""}" id="{anchor}">'
            f'<div class="dayhead"><span class="dayno">Day {n}</span><span class="daytitle">{title}</span></div>'
            f'<div class="daybody"><div class="daylist">{groups}</div><div class="dayimgs">{figs}</div></div></div>')


one_night = (
    day("one-day1", 1, "Halifax and Hebden Bridge",
        group("Morning", stop("10:00am", "Allow 1 to 1½ hours", "The Piece Hall",
              "Start in Halifax at The Piece Hall, the Georgian cloth hall where handloom weavers once sold their \"pieces\" of woollen cloth. Opened in 1779, it's now a grand open square lined with independent shops, cafés and bars, and free to walk round.",
              "It's a few minutes' walk from Halifax station."))
        + leg("To Hebden Bridge: about 8 miles, around 20 minutes by car or train")
        + group("Lunch", stop("12:30pm", "Allow 1 hour", "Hebden Bridge",
              "Lunch in Hebden Bridge, a mill town in the steep sided Calder Valley, with independent shops and cafés and narrowboats moored along the Rochdale Canal."))
        + group("Afternoon", stop("2:00pm", "Allow 2 hours", "Hardcastle Crags",
              "Woodland walks in a deep wooded valley just above Hebden Bridge, cared for by the National Trust, following the river up to Gibson Mill, a restored 19th century cotton mill."))
        + group("Evening", stop("6:30pm", "", "Holdsworth House Hotel",
              "A 17th century manor house on the edge of Halifax, with oak panelled rooms and open fires. Spend the evening over dinner in the restaurant, then a nightcap by the fire.")),
        fig("piece-hall-halifax", "The Piece Hall, Halifax's Georgian square", "", "The Piece Hall, Halifax")
        + fig("hebden-bridge-canal", "Narrowboats on the canal at Hebden Bridge", "", "The Rochdale Canal at Hebden Bridge")
        + fig("holdsworth-house-tea-by-the-fire", "Tea by the fire at Holdsworth House", "", "Tea by the fire at Holdsworth House Hotel")),
    day("one-day2", 2, "Before you head home",
        group("Morning", stop("10:00am", "Allow half a day", "Haworth",
              "After breakfast, drive about 25 minutes to Haworth, the hilltop village where Charlotte, Emily and Anne Brontë wrote their novels. Walk up the cobbled Main Street to the Brontë Parsonage Museum, the family's home, then out onto the moors that inspired Wuthering Heights.",
              "Check the museum's opening times before you go.")),
        fig("haworth", "Haworth, the Brontës' village", "", "Haworth"),
        flip=True),
)

two_nights = (
    day("two-day1", 1, "Art in the Wakefield countryside",
        group("Morning", stop("10:00am", "Allow 3 hours", "Yorkshire Sculpture Park",
              "Open air art across 500 acres of historic parkland, with works by Henry Moore and Barbara Hepworth among the trees, lakes and fields, and indoor galleries for changing exhibitions.",
              "Entry is free; you pay for parking."))
        + leg("To Wakefield: about 20 minutes' drive")
        + group("Lunch and afternoon", stop("1:30pm", "Allow 1½ hours", "The Hepworth Wakefield",
              "Lunch at the gallery café, then The Hepworth Wakefield, by the River Calder, named after Barbara Hepworth, who was born in Wakefield. Her own work sits alongside changing exhibitions, and entry is free."))
        + group("Evening · choose your base",
              stop("6:00pm", "", "Waterton Park Hotel &amp; Spa",
                   "Cross the footbridge to Walton Hall, a Georgian house on its own island in a lake, once home to the naturalist Charles Waterton. Swim in the indoor pool before dinner.")
              + stop("6:00pm", "", "Or Holdsworth House Hotel",
                   "A 17th century manor house on the edge of Halifax, with oak panelled rooms, open fires and dinner in the restaurant.")),
        fig("yorkshire-sculpture-park", "Yorkshire Sculpture Park: art in the open air", "", "Yorkshire Sculpture Park")
        + fig("hepworth-wakefield", "The Hepworth Wakefield, by the River Calder", "", "The Hepworth Wakefield")
        + fig("waterton-park-walton-hall", "Walton Hall, on its island at Waterton Park", "", "Walton Hall at Waterton Park Hotel &amp; Spa")),
    day("two-day2", 2, "Whitby and the coast",
        group("Morning", stop("9:30am", "Allow about 2 hours", "Drive north",
              "Head north for the coast, about two hours' drive, with the last stretch over the North York Moors."))
        + group("Lunch and afternoon", stop("11:30am", "Allow 3 hours", "Whitby Abbey and the harbour",
              "The ruins of Whitby Abbey stand on the East Cliff above the harbour. Climb the 199 steps from the old town to reach them, then come back down for fish and chips by the harbour.",
              "Whitby Abbey is cared for by English Heritage: check opening times, and book ahead in summer."))
        + leg("To Guisborough: about 45 minutes' drive across the North York Moors")
        + group("Evening", stop("6:00pm", "", "Gisborough Hall",
              "Spend your second night at Gisborough Hall, a Victorian country house at the foot of the North York Moors. Toast marshmallows at the fire pit, then dinner in the restaurant.")),
        fig("whitby-abbey", "Whitby Abbey, on the East Cliff", "", "Whitby Abbey")
        + fig("gisborough-hall-exterior", "Gisborough Hall, at the foot of the moors", "", "Gisborough Hall")
        + fig("gisborough-hall-firepit", "Marshmallows at the fire pit", "", "Toasting marshmallows at the fire pit at Gisborough Hall"),
        flip=True),
    day("two-day3", 3, "A walk before home",
        group("Morning", stop("9:30am", "Allow about 2 hours", "Roseberry Topping",
              "Climb Roseberry Topping, the distinctive half cone hill a short drive from Gisborough Hall, for views across the moors and, on a clear day, to the coast. The last climb to the top is steep and rocky.",
              "Park at Newton under Roseberry for the shortest way up.")),
        fig("roseberry-topping", "Roseberry Topping, above the moors", "", "Roseberry Topping"),
    ),
)

# ------------------------------------------------------------------ attractions (on the page for now; pages of their own later)

attractions = [
    ("The Piece Hall", "Halifax", "A Georgian cloth hall, now a square of independent shops, cafés and bars. Free to walk round."),
    ("Hardcastle Crags", "Hebden Bridge", "National Trust woodland in a deep valley, with walks up to Gibson Mill."),
    ("Brontë Parsonage Museum", "Haworth", "The Brontë family's home, at the top of Haworth's cobbled Main Street. Check opening times."),
    ("Yorkshire Sculpture Park", "Near Wakefield", "Open air art across 500 acres of parkland. Entry is free; parking is charged."),
    ("The Hepworth Wakefield", "Wakefield", "Barbara Hepworth's work and changing exhibitions, by the River Calder. Entry is free."),
    ("National Coal Mining Museum for England", "Near Wakefield", "Go underground with a former miner as your guide. A good one for a rainy day."),
    ("Whitby Abbey", "Whitby", "Abbey ruins on the East Cliff, 199 steps above the old town. Check opening times."),
    ("Roseberry Topping", "Near Guisborough", "A half cone hill on the edge of the North York Moors, with wide views from the top."),
]
attr_html = "".join(f'<div class="attr"><h4>{n}</h4><div class="meta">{p}</div><p>{d}</p></div>' for n, p, d in attractions)

# ------------------------------------------------------------------ FAQs

faqs = [  # as people ask an AI assistant (Bianca, 8 Dec, on the Lake District page); short answers that lead with the answer
    ("Is it worth visiting Yorkshire for just one night, or is it too rushed?", "It's worth it if you stay in one area. Base yourself at Holdsworth House Hotel in Halifax: The Piece Hall in the morning, Hebden Bridge and Hardcastle Crags in the afternoon, and Haworth for the Brontë Parsonage Museum on the way home."),
    ("Where should we base ourselves for two nights in Yorkshire?", "Split it. Spend the first night in West Yorkshire, at Waterton Park Hotel &amp; Spa or Holdsworth House Hotel, for Yorkshire Sculpture Park and The Hepworth Wakefield. Spend the second at Gisborough Hall, on the edge of the North York Moors, for Whitby and Roseberry Topping."),
    ("What is the best hotel for visiting Haworth and Brontë country?", "Holdsworth House Hotel in Halifax, about 25 minutes' drive from Haworth, with Hebden Bridge and The Piece Hall close by too."),
    ("Where should I stay to visit Yorkshire Sculpture Park?", "Waterton Park Hotel &amp; Spa, south of Wakefield, about 20 minutes' drive from the sculpture park and close to The Hepworth Wakefield."),
    ("What is the best base for Whitby and the North York Moors?", "Gisborough Hall at Guisborough, on the northern edge of the North York Moors, about 45 minutes' drive from Whitby, with Roseberry Topping a few minutes away."),
    ("Is there a hotel in Yorkshire with a spa and an indoor pool for a weekend break?", "Waterton Park Hotel &amp; Spa, where Walton Hall stands on its own island in a lake, with an indoor pool and spa."),
    ("What can I do in Yorkshire when it rains?", "Go underground at the National Coal Mining Museum for England, or spend the afternoon at The Hepworth Wakefield, both near Waterton Park Hotel &amp; Spa. Near Halifax, the Brontë Parsonage Museum in Haworth suits a wet day too."),
    ("What are some romantic things to do in Yorkshire for a couples' weekend?", "Walk through Hardcastle Crags to Gibson Mill, then dinner by the fire at Holdsworth House Hotel. Or cross the footbridge to Waterton Park Hotel &amp; Spa's island, and end the day with fish and chips by the harbour in Whitby."),
]
faq_html = "".join(f"<details{' open' if i == 0 else ''}><summary>{q}</summary><p>{a}</p></details>" for i, (q, a) in enumerate(faqs))

# the FAQs as FAQPage structured data (Google's FAQ rich result), from the same questions and answers as the page
faq_schema = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
    {"@type": "Question", "name": htmllib.unescape(q),
     "acceptedAnswer": {"@type": "Answer", "text": htmllib.unescape(re.sub(r"<[^>]+>", "", a))}} for q, a in faqs]},
    ensure_ascii=False)

# ------------------------------------------------------------------ hotels (names and place lines as each hotel's CBH page)

hotels = [
    ("holdsworth-house-exterior", "Holdsworth House Hotel", "Halifax, West Yorkshire", "A 17th century manor house on the edge of Halifax, with oak panelled rooms, open fires and dinner in the restaurant. The Piece Hall, Hebden Bridge and Haworth are all a short drive, which makes it the base for Brontë country."),
    ("waterton-park-aerial", "Waterton Park Hotel &amp; Spa", "Wakefield, West Yorkshire", "Walton Hall stands on its own island in a lake, reached by a footbridge, once home to the naturalist Charles Waterton. There's an indoor pool and spa, and Yorkshire Sculpture Park and The Hepworth Wakefield are close by."),
    ("gisborough-hall-exterior", "Gisborough Hall", "Guisborough, North Yorkshire", "A Victorian country house at the foot of the North York Moors, with log fires and a fire pit in the garden. Roseberry Topping is a few minutes away and Whitby about 45 minutes, so it's the base for the moors and the coast."),
]
# each hotel's CBH page: TO CHECK, the slugs are a guess (the site's pages couldn't be read from here)
HOTEL_URL = {
    "Holdsworth House Hotel": "https://classicbritishhotels.com/hotels/holdsworth-house-hotel/",
    "Waterton Park Hotel &amp; Spa": "https://classicbritishhotels.com/hotels/waterton-park-hotel-spa/",
    "Gisborough Hall": "https://classicbritishhotels.com/hotels/gisborough-hall/",
}
NEW_TAB = 'target="_blank" rel="noopener"'
cards = "".join(
    # the photo, the name and both buttons all open the hotel's CBH page in a new tab (Scott, 1 Dec: "same with this part");
    # Book now can point at the booking engine once Lee has its link
    f'<article class="card"><a href="{HOTEL_URL[h]}" {NEW_TAB}><img src="{img(n)}" alt="{h}"></a><div class="cb"><div class="meta">{loc}</div>'
    f'<h4><a href="{HOTEL_URL[h]}" {NEW_TAB}>{h}</a></h4><p>{d}</p>'
    f'<div class="btns"><a class="pill" href="{HOTEL_URL[h]}" {NEW_TAB}>Book now</a><a class="pill outline" href="{HOTEL_URL[h]}" {NEW_TAB}>Details</a></div></div></article>'
    for n, h, loc, d in hotels
)
# which hotel suits whom (Bianca, 1 Dec: "a simple comparison table")
compare = [
    ("Holdsworth House Hotel", "Historic character, fireside dining and Brontë country", "Halifax, Hebden Bridge, Haworth"),
    ("Waterton Park Hotel &amp; Spa", "Spa breaks, a lakeside island setting and art days out", "Wakefield, Yorkshire Sculpture Park, The Hepworth Wakefield"),
    ("Gisborough Hall", "The North York Moors, the coast and country walks", "Guisborough, Roseberry Topping, Whitby"),
]
compare_html = ('<table class="compare"><thead><tr><th>Hotel</th><th>Best suited to</th><th>Your base for</th></tr></thead><tbody>'
                + "".join(f"<tr><td>{h}</td><td>{b}</td><td>{p}</td></tr>" for h, b, p in compare) + "</tbody></table>")

thumbs = "".join(
    f'<a class="thumb" href="{HOTEL_URL[h]}" {NEW_TAB}><img src="{img(n)}" alt="{h}"><span class="meta">{loc}</span><span class="name">{h}</span></a>'
    for n, h, loc, d in hotels
)

# ------------------------------------------------------------------ top tips, each with a line icon

ICONS = {
    "ticket": "M3 8h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 8v10",
    "bus": "M5 4h14v12H5zM5 10h14M8 19v-3M16 19v-3M8 13h.01M16 13h.01",
    "rain": "M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9zM12 12v6a2 2 0 0 0 4 0",
    "dinner": "M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10",
    "calendar": "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
    "ferry": "M3 14h18l-2 5H5zM7 14V9h10v5M12 9V5M3 21c3 0 3-1.5 6-1.5s3 1.5 6 1.5 3-1.5 6-1.5",
    "car": "M5 16V11l2-5h10l2 5v5zM5 16v3M19 16v3M5 11h14M8 13.5h.01M16 13.5h.01",
    "view": "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
    "market": "M4 10h16M5 10l1.5-5h11L19 10M6 10v9h12v-9M10 19v-5h4v5",
    "mountain": "M3 19l6-10 4 6 2-3 6 7zM9 9l1.5 2.5",
    "train": "M7 4h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM5 11h14M8.5 14h.01M15.5 14h.01M8 17l-2 3M16 17l2 3",
    "swim": "M3 17c3 0 3-2 6-2s3 2 6 2 3-2 6-2M3 21c3 0 3-2 6-2s3 2 6 2 3-2 6-2M15 7a2 2 0 1 0 0-.01M8 13l4-5 3 3",
}


def icon(name):
    return (f'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="{ICONS[name]}" fill="none" stroke="currentColor" '
            f'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>')


tips = [  # TO CHECK before it goes live, each against an official source, as the Lake District's (round 3, 7 Dec)
    ("car", "Yorkshire is big: Halifax to Whitby is around two and a half hours by car, so on a short break stay in one area, or split two nights between West Yorkshire and the north."),
    ("ticket", "Entry to Yorkshire Sculpture Park and The Hepworth Wakefield is free; at the sculpture park you pay for parking."),
    ("train", "Steam trains run on the Keighley &amp; Worth Valley Railway, which stops at Haworth, and on the North Yorkshire Moors Railway to Whitby. Check timetables: both run fewer trains in winter."),
    ("calendar", "The heather on the North York Moors is at its purple best from mid August into early September."),
    ("view", "For the classic view of Whitby Abbey, look up from the swing bridge in the old town, or across the harbour from the West Cliff."),
    ("mountain", "The last climb up Roseberry Topping is steep and rocky, so wear proper boots, especially after rain."),
]
tip_html = "".join(f'<li class="tip">{icon(i)}<span>{t}</span></li>' for i, t in tips)

# ------------------------------------------------------------------ more itineraries / more inspiration
# every tile has a photo (Scott, 28 Nov); the Cotswolds tile is the village aerial Scott sent (30 Nov)

# the six cards link to live CBH pages, the whole card clickable, same tab (internal links). Until the Yorkshire,
# Cotswolds and Scotland itineraries exist, those cards go to the region's hotels page with "View hotels" (Scott, 2 Dec)
def tile(href, photo, label, small=""):
    s = f"<small>{small}</small>" if small else ""
    return f'<a class="tile" href="{href}" style="background-image:url({img(photo)})"><span>{label}{s}</span></a>'


itin_tiles = (  # the Lake District card goes to its itinerary page once it's live (link TO CHECK)
    tile("https://classicbritishhotels.com/location/hotels-in-the-lake-district/", "low-wood-bay-aerial", "Lake District itineraries")
    + tile("https://classicbritishhotels.com/location/hotels-in-the-cotswolds/", "cotswolds-village-aerial", "Cotswolds itineraries", "View hotels")
    + tile("https://classicbritishhotels.com/location/hotels-in-scotland/", "destination-edinburgh-scotland", "Scotland itineraries", "View hotels")
)
insp_tiles = (
    tile("https://classicbritishhotels.com/location/hotels-in-yorkshire/", "holdsworth-house-aerial", "Yorkshire hotels")
    + tile("https://classicbritishhotels.com/offer-category/spa-breaks/", "waterton-park-indoor-pool", "Spa &amp; Wellness")
    + tile("https://classicbritishhotels.com/offer-category/golf-breaks/", "dalmahoy-golf-course", "Golf breaks")
)

# the foot of the page: one line inviting tags, then the CBH social icons as on the live site footer (black circles,
# white logos), each opening its profile in a new tab (Scott, 2 Dec). Same handle on Instagram and TikTok.
SOCIAL = [
    ("Facebook", "https://www.facebook.com/classicbritishhotels",
     '<path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21z"/>'),
    ("Instagram", "https://www.instagram.com/classicbritishhotels",
     '<rect x="4.5" y="4.5" width="15" height="15" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/>'
     '<circle cx="12" cy="12" r="3.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="16.4" cy="7.6" r="1.1"/>'),
    ("TikTok", "https://www.tiktok.com/@classicbritishhotels",
     '<path d="M15.6 3.5c.3 2.1 1.6 3.5 3.7 3.7v2.9a6.6 6.6 0 0 1-3.7-1.1v6.1a5.1 5.1 0 1 1-5.1-5.1c.3 0 .6 0 .9.1v3a2.2 2.2 0 1 0 1.3 2V3.5z"/>'),
    ("LinkedIn", "https://www.linkedin.com/company/classic-british-hotels",
     '<path d="M5.3 9.4h3v9.8h-3zM6.8 4.8a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM10.2 9.4h2.9v1.3c.4-.8 1.4-1.6 2.9-1.6 3.1 0 3.6 2 3.6 4.6v5.5h-3v-4.9c0-1.2 0-2.6-1.6-2.6s-1.8 1.2-1.8 2.5v5h-3z"/>'),
]
social_html = ('<section class="social"><p>Tag us on your trip @classicbritishhotels</p><div class="socials">'
               + "".join(f'<a href="{u}" target="_blank" rel="noopener" aria-label="Classic British Hotels on {n}">'
                         f'<svg viewBox="0 0 24 24" aria-hidden="true">{g}</svg></a>' for n, u, g in SOCIAL)
               + "</div></section>")

SERIF = "'ivypresto-display','Cormorant Garamond',Georgia,serif"
SANS = "'gill-sans-nova','Gill Sans','Gill Sans MT',Lato,sans-serif"

css = f"""
:root{{--ink:rgb(9,9,10);--grey:#6b6b6b;--line:#e4e2de;--warm:#f6f3ef;--gold:#C39E55}}
*{{box-sizing:border-box}}
body{{margin:0;font-family:{SANS};word-spacing:.1em;font-weight:300;font-size:17px;line-height:1.75;color:var(--ink);background:#fff}}
a{{color:inherit}}
.note{{background:#fbf6ea;font-size:13px;padding:7px 16px;text-align:center;color:#7a6630;letter-spacing:0}}
header{{display:flex;align-items:center;gap:28px;padding:10px 40px;border-bottom:1px solid var(--line);background:#fff;position:sticky;top:0;z-index:10}}
header .logo img{{height:62px;display:block}}
.search{{display:flex;align-items:center;justify-content:space-between;background:#f0efed;border-radius:800px;padding:10px 22px;width:220px;font-family:{SERIF};font-size:19px;color:#8a8a8a}}
.search svg{{width:16px;height:16px}}
nav.main{{margin-left:auto;display:flex;align-items:center;gap:26px;font-size:17px;font-weight:400}}
nav.main a{{text-decoration:none}}nav.main .dd::after{{content:"";display:inline-block;width:6px;height:6px;border-right:1.5px solid var(--ink);border-bottom:1.5px solid var(--ink);transform:rotate(45deg);margin:0 0 4px 8px}}
.pill{{display:inline-block;background:var(--ink);color:#fff;border:1px solid var(--ink);border-radius:800px;padding:12px 30px;text-decoration:none;font-family:{SANS};font-weight:400;font-size:15px;letter-spacing:0;text-transform:uppercase;line-height:1.2}}
.pill.outline{{background:#fff;color:var(--ink)}}
.wrap{{max-width:1180px;margin:0 auto;padding:0 40px}}
.crumb{{text-align:center;font-size:16px;color:#9a9a9a;padding:46px 0 20px}}.crumb b{{color:var(--ink);font-weight:400}}.crumb i{{font-style:normal;margin:0 10px}}
.hero{{border-radius:12px;overflow:hidden;height:640px;background:center/cover no-repeat}}
.titleblock{{text-align:center;padding:70px 0 0}}
.eyebrow{{color:var(--gold);font-size:14px;font-weight:600;letter-spacing:0;text-transform:uppercase}}
h1{{font-family:{SERIF};font-weight:300;font-size:60px;line-height:1.1;margin:14px auto 18px;max-width:900px;text-wrap:balance}}
.sub{{font-size:20px;color:#585858;margin:0}}
h2{{font-family:{SERIF};font-weight:300;font-size:36px;line-height:1.2;margin:8px 0 14px}}
h4{{font-family:{SERIF};font-weight:400;font-size:24px;line-height:1.25;margin:0 0 4px}}
.jump{{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin:40px 0 0}}
.jump .pill{{font-size:13px;padding:10px 22px}}.pill .lower{{text-transform:none}}
.about{{padding:80px 0 10px}}.about h2{{text-align:center}}.about p{{color:#585858}}
.quick{{margin:26px 0 0;display:grid;grid-template-columns:120px 1fr;gap:8px 18px;font-size:15.5px;border-top:1px solid var(--line);padding-top:18px}}
.quick dt{{color:var(--gold);font-size:12.5px;font-weight:600;letter-spacing:0;text-transform:uppercase;padding-top:3px}}.quick dd{{margin:0;color:#585858}}
.thumbs{{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:34px}}
.thumb{{text-decoration:none;display:block}}.thumb img{{width:100%;aspect-ratio:3/2;object-fit:cover;display:block;border-radius:12px}}
.thumb .meta{{display:block;color:var(--gold);font-size:12.5px;font-weight:600;text-transform:uppercase;line-height:1.45;margin:12px 0 2px}}
.thumb .name{{display:block;font-family:{SERIF};font-size:22px;line-height:1.25}}
section.itin{{padding:80px 0 20px}}section.itin .head{{text-align:center;max-width:780px;margin:0 auto 10px}}section.itin .head p{{color:#585858}}
.day{{margin:56px 0 0;scroll-margin-top:100px}}
.dayhead{{display:flex;align-items:baseline;gap:22px;padding-bottom:14px;border-bottom:1px solid var(--ink);margin-bottom:8px}}
.dayno{{font-family:{SERIF};font-weight:300;font-size:56px;line-height:1;font-variant-numeric:lining-nums}}
.daytitle{{font-size:15px;font-weight:600;text-transform:uppercase;color:var(--gold)}}
.daybody{{display:grid;grid-template-columns:1.25fr 1fr;gap:56px;align-items:start}}
.day.flip .daylist{{order:2}}.day.flip .dayimgs{{order:1}}
.dayimgs{{display:grid;gap:18px;padding-top:26px}}
.fit{{font-size:15px;color:var(--grey);margin-top:4px}}
.group{{margin:22px 0 6px}}
.tag{{color:var(--gold);font-size:13px;font-weight:600;letter-spacing:0;text-transform:uppercase;margin-bottom:4px}}
.stop{{padding:12px 0 14px;border-top:1px solid var(--line)}}.stop p{{margin:6px 0 0;color:#585858}}
.when{{font-size:13px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--grey);margin-top:2px}}
.stop p.localtip{{font-size:15px;margin-top:8px}}.localtip b{{color:var(--gold);font-weight:600;text-transform:uppercase;font-size:12.5px;margin-right:6px}}
.leg{{font-size:14px;font-style:italic;color:var(--grey);padding:6px 0 2px}}

.compare{{width:100%;border-collapse:collapse;margin:30px 0 8px;font-size:15.5px}}.compare th{{text-align:left;color:var(--gold);font-size:12.5px;font-weight:600;text-transform:uppercase;padding:10px 12px;border-bottom:1px solid var(--ink)}}.compare td{{padding:14px 12px;border-bottom:1px solid var(--line);color:#585858;vertical-align:top}}.compare td:first-child{{font-family:{SERIF};font-size:20px;color:var(--ink)}}
figure{{margin:0}}figure img{{width:100%;aspect-ratio:3/2;object-fit:cover;display:block;border-radius:12px}}figcaption{{font-size:14px;font-style:italic;color:var(--grey);padding-top:8px}}.credit{{display:block;font-style:normal;font-size:11.5px;color:#9a9a9a;margin-top:2px}}
.cta{{text-align:center;margin-top:44px}}
.split{{display:grid;grid-template-columns:1fr 1fr;gap:70px;align-items:center;padding:60px 0}}
.split p{{color:#585858}}
#rain .strip{{display:grid;grid-template-columns:1fr 1fr;gap:16px}}
.attractions{{display:grid;grid-template-columns:repeat(4,1fr);gap:0 28px;margin-top:30px}}
.attr{{border-top:1px solid var(--ink);padding:18px 0 26px}}.attr h4{{font-size:22px}}.attr .meta{{color:var(--gold);font-size:12.5px;font-weight:600;text-transform:uppercase;margin:4px 0 8px}}.attr p{{margin:0;font-size:15.5px;color:#585858}}
.center{{text-align:center}}
.cards{{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:30px}}
.card{{border:1px solid var(--line);display:flex;flex-direction:column;background:#fff}}.card img{{width:100%;aspect-ratio:5/3;object-fit:cover;display:block}}
.card .cb{{padding:22px 20px 22px;display:flex;flex-direction:column;flex:1}}.card .meta{{color:var(--gold);font-size:13px;font-weight:600;text-transform:uppercase;line-height:1.45;margin-bottom:8px}}
.card h4{{font-size:24px;margin-bottom:10px;text-wrap:balance}}.card h4 a{{color:inherit;text-decoration:none}}.card p{{font-size:15.5px;color:#585858;flex:1;margin:0 0 18px}}.btns{{display:flex;gap:10px}}
.tips ul{{list-style:none;padding:0;margin:26px 0 0;display:grid;grid-template-columns:1fr 1fr;gap:0 48px}}
.tip{{display:flex;gap:18px;align-items:flex-start;padding:18px 0;border-top:1px solid var(--line);color:#585858}}
.tip .icon{{flex:none;width:34px;height:34px;color:var(--gold);margin-top:2px}}

details{{border-bottom:1px solid var(--line);padding:18px 0}}summary{{cursor:pointer;font-family:{SERIF};font-size:24px;font-weight:300;line-height:1.3;gap:16px;list-style:none;display:flex;justify-content:space-between;align-items:center}}
summary::-webkit-details-marker{{display:none}}summary::after{{content:"+";font-family:{SANS};font-size:26px;font-weight:300}}details[open] summary::after{{content:"\\2212"}}details p{{margin:10px 0 0;color:#585858}}
.tiles{{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:26px}}
.tile{{position:relative;height:220px;border-radius:12px;overflow:hidden;background:center/cover no-repeat #2b2b28;display:flex;align-items:flex-end;justify-content:center;text-decoration:none}}
.tile::after{{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.72),rgba(0,0,0,.25) 55%,rgba(0,0,0,0) 80%)}}
.tile span{{position:relative;z-index:1;color:#fff;font-family:{SERIF};font-size:28px;font-weight:400;text-align:center;padding:0 16px 22px;line-height:1.15;text-shadow:0 1px 10px rgba(0,0,0,.35)}}.tile small{{display:block;font-family:{SANS};font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-top:8px;color:var(--gold)}}
section.block{{padding:70px 0 10px}}
.totop{{position:fixed;right:24px;bottom:24px;width:48px;height:48px;border-radius:50%;background:var(--ink);color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.18);z-index:50}}.totop svg{{width:20px;height:20px}}.social{{text-align:center;margin-top:70px}}.social p{{font-size:15px;color:var(--grey);margin:0 0 14px}}.socials{{display:flex;justify-content:center;gap:12px}}.socials a{{width:40px;height:40px;border-radius:50%;background:var(--ink);color:#fff;display:flex;align-items:center;justify-content:center}}.socials svg{{width:20px;height:20px;fill:currentColor}}
footer{{margin-top:90px;background:var(--ink);color:#bdbdbd;text-align:center;padding:40px;font-size:14px}}
@media(max-width:900px){{header{{padding:10px 16px}}.search,nav.main{{display:none}}header .pill{{margin-left:auto}}.wrap{{padding:0 16px}}.hero{{height:380px}}h1{{font-size:42px}}
.split,.cards,.tiles,.thumbs,.daybody{{grid-template-columns:1fr;gap:24px}}.day.flip .daylist{{order:1}}.day.flip .dayimgs{{order:2}}.dayimgs{{padding-top:0}}.dayno{{font-size:44px}}
.attractions{{grid-template-columns:1fr 1fr}}.compare thead{{display:none}}.compare tr{{display:block;padding:16px 0;border-bottom:1px solid var(--line)}}.compare td{{display:block;padding:2px 0;border:0}}.compare td:first-child{{margin-bottom:6px}}.compare td:nth-child(2)::before,.compare td:nth-child(3)::before{{display:block;color:var(--gold);font-size:11.5px;font-weight:600;text-transform:uppercase;margin:8px 0 2px}}.compare td:nth-child(2)::before{{content:"Best suited to"}}.compare td:nth-child(3)::before{{content:"Your base for"}}.tips ul{{grid-template-columns:1fr}}}}
@media print{{.livemap,.totop{{display:none}}#map .mapwrap{{grid-template-columns:1fr}}}}
"""

html = f"""<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Yorkshire Itineraries: 1 &amp; 2-Night Breaks | Classic British Hotels</title>
<meta name="description" content="Discover our Yorkshire itineraries for one or two nights. Explore Halifax, Haworth, Wakefield and Whitby, and choose the ideal hotel base for your stay.">
<meta property="og:type" content="article"><meta property="og:site_name" content="Classic British Hotels"><meta property="og:title" content="Yorkshire Itineraries: One and Two-Night Breaks"><meta property="og:description" content="Discover our Yorkshire itineraries for one or two nights. Explore Halifax, Haworth, Wakefield and Whitby, and choose the ideal hotel base for your stay."><meta property="og:image" content="https://classicbritishhotels.com/wp-content/uploads/2026/04/destination-hebden-bridge-yorkshire-001_web.jpg">
<script type="application/ld+json">{faq_schema}</script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Lato:wght@300;400;700&display=swap">
<style>{css}</style><style>{region_map.CSS}</style></head><body id="top">
<div class="note">Draft for review, not live yet. Credited photos are placeholders.</div>
<header><a class="logo" href="#"><img src="{logo}" alt="Classic British Hotels &amp; Resorts"></a>
<div class="search">Search hotels <svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 15l6 6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></div>
<nav class="main"><a class="dd" href="#">Hotels</a><a class="dd" href="#">Offers &amp; Inspiration</a><a class="dd" href="#">Meetings</a><a href="#">Gifts</a></nav>
<a class="pill" href="#">Book now</a></header>
<div class="wrap">
<div class="crumb">Home<i>/</i>Travel Guide<i>/</i><b>Yorkshire Itineraries</b></div>
<div class="hero" style="background-image:url('{img("waterton-park-aerial")}')"></div>
<div class="titleblock"><div class="eyebrow">Travel guide</div><h1>Yorkshire Itineraries: One and Two-Night Breaks</h1>
<p class="sub">Your stay in Yorkshire, with itineraries for a one or two night break based at one of our hotels.</p>
<div class="jump"><a class="pill outline" href="#one">1 night</a><a class="pill outline" href="#two">2 nights</a><a class="pill outline" href="#rain">Rainy day</a><a class="pill outline" href="#attractions">Attractions</a><a class="pill outline" href="#stay">Where to stay</a><a class="pill outline" href="#tips">Top tips</a><a class="pill outline" href="#faqs">FAQ<span class="lower">s</span></a></div></div>
<section class="about" id="about"><h2>About Yorkshire</h2>
<p>Yorkshire is England's largest county, with two national parks, the Yorkshire Dales and the North York Moors, a coast of fishing towns and cliffs, and the mill towns of West Yorkshire, built on wool. Three of our hotels sit across it, from Halifax and Wakefield to the edge of the moors.</p>
<p>In late summer the heather turns the North York Moors purple, and in autumn the wooded valleys around Hebden Bridge go gold. Winter suits a fireside, with frost on the moors and quieter paths.</p><p>Halifax and Wakefield Westgate both have direct trains from London King's Cross, and the M62 and M1 cross West Yorkshire; Guisborough and the coast are reached by the A19 and the A171.</p>
<dl class="quick"><dt>Best for</dt><dd>Walkers, couples, art and history lovers</dd><dt>Ideal stay</dt><dd>1 to 2 nights</dd><dt>Covers</dt><dd>Halifax, Hebden Bridge, Haworth, Wakefield, Whitby, Guisborough, the North York Moors</dd><dt>Highlights</dt><dd>The Piece Hall, Brontë Parsonage Museum, Yorkshire Sculpture Park, Whitby Abbey, Roseberry Topping</dd></dl>
<div class="thumbs">{thumbs}</div></section>
<section class="itin" id="one"><div class="head"><div class="eyebrow">Itinerary</div><h2>One night in Yorkshire</h2><p>A night in Halifax: a Georgian cloth hall, a mill town in the valley and woodland above it, then dinner in a 17th century manor house.</p><p class="fit">Best for couples and history lovers. Short on time? Keep The Piece Hall and Haworth.</p></div>{"".join(one_night)}<div class="cta"><a class="pill" href="#stay">Choose your hotel</a></div></section>
<section class="itin" id="two"><div class="head"><div class="eyebrow">Itinerary</div><h2>Two nights in Yorkshire</h2><p>Art in the Wakefield countryside, then Whitby and the North York Moors in the north.</p><p class="fit">Best for art lovers and walkers. Short on time? Keep Yorkshire Sculpture Park and Whitby Abbey.</p></div>{"".join(two_nights)}<div class="cta"><a class="pill" href="#stay">Choose your hotel</a></div></section>
<div class="split" id="rain"><div class="strip">{fig("waterton-park-indoor-pool", "Rain outside, warm water in", "", "The indoor pool at Waterton Park Hotel &amp; Spa")}{fig("holdsworth-house-spa", "Somewhere to wait out a downpour", "", "The spa at Holdsworth House Hotel")}</div>
<div><div class="eyebrow">If it rains</div><h2>Rainy day alternative</h2><p>Spend the afternoon in the indoor pool at Waterton Park Hotel &amp; Spa, then go underground at the National Coal Mining Museum for England nearby, with a former miner as your guide. The Hepworth Wakefield and the Brontë Parsonage Museum in Haworth suit a wet day too (check opening times).</p></div></div>
<section class="block" id="attractions"><div class="center"><div class="eyebrow">What to see</div><h2>Top attractions</h2></div><div class="attractions">{attr_html}</div></section>
<section class="block center" id="map"><div class="eyebrow">The route</div><h2>Map</h2><div class="mapwrap">{region_map.live()}{region_map.legend()}</div></section>
<section class="block" id="stay"><div class="center"><div class="eyebrow">Where to stay</div><h2>Our hotels in Yorkshire</h2></div>{compare_html}<div class="cards">{cards}</div></section>
<section class="block tips" id="tips"><div class="center"><div class="eyebrow">Good to know</div><h2>Top tips</h2></div><ul>{tip_html}</ul></section>
<section class="block" id="faqs"><div class="center"><div class="eyebrow">Good to know</div><h2>Yorkshire FAQs</h2></div>{faq_html}</section>
<section class="block"><div class="center"><div class="eyebrow">Plan your next break</div><h2>More itineraries</h2></div><div class="tiles">{itin_tiles}</div></section>
<section class="block"><div class="center"><div class="eyebrow">Ideas for your stay</div><h2>More inspiration</h2></div><div class="tiles">{insp_tiles}</div></section>
</div>{social_html}
<footer>Classic British Hotels &amp; Resorts · draft for review</footer><a class="totop" href="#top" aria-label="Back to top"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a></body></html>"""
OUT.write_text(html)
print(OUT, len(html) // 1024, "KB")
