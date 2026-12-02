"""Lake District itinerary page mock-up in the live classicbritishhotels.com style (Scott's screenshots, 26 Nov):
white page, logo + nav + black pill BOOK NOW, centred breadcrumb, rounded hero inside the margins, gold caps eyebrow,
light display serif H1, offer-card style hotel cards, pill buttons, rounded category tiles. Fonts: ivypresto-display
and gill-sans-nova are Adobe Fonts; stand-ins are Cormorant Garamond (light) and the system Gill Sans (Mac) / Gill Sans
MT (Windows Office), then Lato.

Round 2 (Lee's notes, 27 Nov):
  - Intro: "Your stay in the Lake District", one line under it, the buttons, then "About the Lake District" as its own
    section with the copy full width and the three hotels as thumbnails linking to their pages.
  - Itineraries: big Day 1 / Day 2 headings that work as anchors; each day's list kept together on one side with its
    photos on the other, swapping sides day to day; fewer photos; "Allow 2 hours" in place of clock times.
  - Map: the key is for attractions only, towns named on the map itself.
  - Top tips with an icon each; a top attractions list; "More itineraries" and "More inspiration" as two sections.
"""
import base64, html as htmllib, json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import lake_map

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


# each day's driving route on the two night plan: Google's own embeds (Share > Embed a map, no API key) and the same
# route as a link for the Word doc, PDFs and print (Scott, 1 Dec)
ROUTES = {
    "two-day1": ("Day 1 route: Hill Top, Hawkshead and Tarn Hows",
                 "https://www.google.com/maps/embed?pb=!1m34!1m12!1m3!1d37188.50549280528!2d-3.0454353302494908!3d54.36967488634996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!4m19!3e6!4m5!1s0x487c959e363f861d%3A0xc8b6ce5d4a11f964!2sNational%20Trust%20-%20Hill%20Top%2C%20Near%20Sawrey%2C%20Ambleside%20LA22%200LF!3m2!1d54.3517192!2d-2.9694784!4m5!1s0x487cbfcfd8b14747%3A0x4e4bff5c1a18aab0!2sHawkshead%2C%20Ambleside!3m2!1d54.375776099999996!2d-2.9994256999999998!4m5!1s0x487cbf0014865e9d%3A0x8a12d4e8b95ee18e!2sTarn%20Hows%20Car%20Park%2C%209XP6%2BMG%2C%20Ambleside%20LA21%208AG!3m2!1d54.386717499999996!2d-3.0386273!5e0!3m2!1sen!2suk!4v1796144729098!5m2!1sen!2suk",
                 "https://www.google.com/maps/dir/?api=1&origin=Hill%20Top%2C%20Near%20Sawrey%2C%20Ambleside%20LA22%200LF&destination=Tarn%20Hows%20Car%20Park%2C%20Ambleside%20LA21%208AG&travelmode=driving&waypoints=Hawkshead%2C%20Ambleside"),
    "two-day2": ("Day 2 route: Grasmere, Keswick, Castlerigg and Lake District Castle Inn Hotel &amp; Spa",
                 "https://www.google.com/maps/embed?pb=!1m40!1m12!1m3!1d148022.22664648533!2d-3.2846149482739557!3d54.57144304213891!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!4m25!3e6!4m5!1s0x487cc194a9ef34f9%3A0x3d8ffdec8fb1681a!2sGrasmere%2C%20Ambleside!3m2!1d54.459734!2d-3.0243919!4m5!1s0x487cc2477a050ef9%3A0xc5fde4338572418d!2sKeswick!3m2!1d54.601276!2d-3.134706!4m5!1s0x487cdc966add2a85%3A0x3320a7342b26eeea!2sCastlerigg%20Stone%20Circle%2C%20Castle%20Ln%2C%20Keswick%20CA12%204RN!3m2!1d54.602824!2d-3.0984019999999997!4m5!1s0x487cd9bc81b7bab1%3A0xcd39510028eb1f51!2sLake%20District%20Castle%20Inn%20Hotel%20%26%20Spa%2C%20Bassenthwaite%2C%20Keswick%20CA12%204RG!3m2!1d54.6833992!2d-3.2192616!5e0!3m2!1sen!2suk!4v1796144758064!5m2!1sen!2suk",
                 "https://www.google.com/maps/dir/?api=1&origin=Grasmere%2C%20Ambleside&destination=Lake%20District%20Castle%20Inn%20Hotel%20%26%20Spa%2C%20Bassenthwaite%2C%20Keswick%20CA12%204RG&travelmode=driving&waypoints=Keswick%7CCastlerigg%20Stone%20Circle%2C%20Castle%20Ln%2C%20Keswick%20CA12%204RN"),
}


def route(anchor):
    # a live Google map of the day's drive, full width under the day, rounded like the photos, loaded only when scrolled to
    if anchor not in ROUTES:
        return ""
    cap, embed, link = ROUTES[anchor]
    return (f'<figure class="route"><div class="routemap"><iframe src="{embed}" title="{cap}" loading="lazy" '
            f'referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>'
            f'<figcaption>{cap} · <a href="{link.replace("&", "&amp;")}" target="_blank" rel="noopener">View the route on Google Maps</a></figcaption></figure>')


def day(anchor, n, title, groups, figs, flip=False):
    return (f'<div class="day{" flip" if flip else ""}" id="{anchor}">'
            f'<div class="dayhead"><span class="dayno">Day {n}</span><span class="daytitle">{title}</span></div>'
            f'<div class="daybody"><div class="daylist">{groups}</div><div class="dayimgs">{figs}</div></div>{route(anchor)}</div>')


one_night = (
    day("one-day1", 1, "Windermere and Ambleside",
        group("Morning", stop("9:30am", "Allow 1 hour", "Orrest Head",
              "Start in Windermere village with the short climb up Orrest Head, about 20 minutes on foot from the station. From the top you look out over Windermere to the Langdale Pikes.",
              "The path starts across the A591 from the station."))
        + leg("To Bowness: about 1.5 miles, a short bus or taxi ride")
        + group("Lunch", stop("12:30pm", "Allow 1 hour", "Bowness",
              "Lunch by the water in Bowness, where the lake cruises leave from the pier."))
        + group("Afternoon", stop("2:00pm", "Allow 2 to 3 hours", "Windermere Lake Cruises and Ambleside",
              "The boat shows you the size of Windermere and drops you in Ambleside without the traffic. From the pier at Waterhead, walk into town for the tiny Bridge House over Stock Beck, with Stock Ghyll Force waterfall a short walk away. Come back by boat, or on the 555 bus to Windermere.",
              "A Freedom of the Lake ticket gives you 24 hours of hop on, hop off sailings, so you can stay in Ambleside as long as you like."))
        + group("Evening · choose your base",
              stop("6:00pm", "", "Low Wood Bay Resort &amp; Spa",
                   "Right on the shore of Windermere, so the evening starts as soon as you're off the water. Spend it in the spa, rated 5 Bubbles by the Good Spa Guide, with its lake view infinity pools and fellside sauna. Then dinner at The W, or at Blue Smoke on the Bay, where dishes are cooked on a wood fired grill.")
              + stop("6:00pm", "", "Or Wild Boar Estate",
                   "A traditional inn under 10 minutes from Bowness. Have a candlelit dinner in the Grill &amp; Smokehouse, with a pint from its own microbrewery.")),
        fig("orrest-head-windermere-view", "Twenty minutes' climb, Windermere below", "Photo: Peter S, CC BY-SA 2.0", "Windermere from Orrest Head")
        + fig("windermere-lake-cruises-mv-teal-bowness", "MV Teal at Bowness: Windermere, seen from its middle", "Photo: Nthep, CC BY-SA 4.0", "MV Teal at Bowness")
        + fig("low-wood-bay-infinity-pool", "Lengths with a lake view at Low Wood Bay", "", "The infinity pool at Low Wood Bay Resort &amp; Spa")),
    day("one-day2", 2, "Before you head home",
        group("Morning", stop("10:00am", "Allow half a day", "Grasmere",
              "After breakfast, drive north to Grasmere, the village where William Wordsworth lived and wrote. Dove Cottage, his home from 1799 to 1808, is largely unchanged since his day, and the Wordsworth Museum sits next door. Pick up some Grasmere Gingerbread before you leave.",
              "Dove Cottage is open Tuesday to Saturday, 10 AM to 4 PM (daily in July and August), with visits by timed ticket, so book ahead. On a Sunday or Monday, walk round the village and the lake instead.")),
        fig("grasmere-lake-and-village", "Grasmere, Wordsworth's home village", "Photo: Peter S, CC BY-SA 2.0", "Grasmere, its lake and village from above"),
        flip=True),
)

two_nights = (
    # Day 1 is its own day, not the one night plan again (Scott, 1 Dec: "I don't want any questions")
    day("two-day1", 1, "Hawkshead and Beatrix Potter",
        group("Morning", stop("10:00am", "Allow 1 to 1½ hours", "Hill Top",
              "Beatrix Potter's farmhouse in Near Sawrey, full of her own furniture and belongings, with the cottage garden that appears in her books. It's about 20 minutes' drive from Low Wood Bay Resort &amp; Spa, and from Wild Boar Estate about 20 minutes with the Windermere car ferry or 40 minutes by road round the lake.",
              "Hill Top opens seasonally, so check dates with the National Trust. If you're arriving by car, book a timed ticket ahead, members too, and arrive at your time: the car park is small."))
        + leg("To Hawkshead: about 2 miles, a few minutes' drive")
        + group("Lunch", stop("12:00pm", "Allow 1 to 2 hours", "Hawkshead",
              "Lunch in Hawkshead, a village of whitewashed cottages and little squares. The centre is car free, so park on the edge of the village and walk in. Wordsworth went to school here, at the old grammar school by the church."))
        + leg("To Tarn Hows: about 10 minutes' drive")
        + group("Afternoon", stop("2:30pm", "Allow 1 to 1½ hours", "Tarn Hows",
              "An easy path runs all the way round the tarn, about a mile and three quarters, with woods at the water's edge and the fells behind. The main path is suitable for wheelchairs and pushchairs, so the whole party can come."))
        + group("Evening · choose your base", stop("6:00pm", "", "Low Wood Bay Resort &amp; Spa or Wild Boar Estate",
              "Stay at Low Wood Bay for the spa and its lake view infinity pools, or at Wild Boar Estate for a candlelit dinner in the Grill &amp; Smokehouse. Both are close to Windermere, so tomorrow's drive north starts from the right side of the Lakes.")),
        # Tarn Hows (Scott, 1 Dec: the real place, in for the Wild Boar tarn stand-in), then the evening's two dinners
        fig("tarn-hows", "Tarn Hows, an easy loop with the fells behind", "Photo: Peter Jeffery, CC BY-SA 2.0", "Tarn Hows, with pines on its shore and the fells behind")
        + fig("low-wood-bay-restaurant", "Dinner at Low Wood Bay, back from Beatrix Potter country", "", "Dinner at Low Wood Bay Resort &amp; Spa")
        + fig("wild-boar-smokehouse", "Candlelit dinners at Wild Boar's Grill &amp; Smokehouse", "", "The Grill &amp; Smokehouse at Wild Boar Estate")),
    day("two-day2", 2, "Grasmere and the north",
        group("Before breakfast",
              stop("", "Allow 1 hour", "Staying at Low Wood Bay Resort &amp; Spa?", "If the spa is open, start the day in the lake view infinity pools while the water is still quiet.")
              + stop("", "Allow 1 hour", "Staying at Wild Boar Estate?", "Walk through the ancient woodland behind the inn to its tarn."))
        + group("Morning", stop("10:00am", "Allow 2 hours", "Grasmere and Loughrigg Terrace",
              "From Grasmere village, follow the lake shore and climb gently onto Loughrigg Terrace for the view back over the lake and the village. Back in the village, call in at the Grasmere Gingerbread Shop, by St Oswald's Church, where Wordsworth is buried."))
        + leg("To Keswick: about 20 minutes' drive north over Dunmail Raise, past Thirlmere")
        + group("Lunch and afternoon",
              stop("12:30pm", "Allow 1 hour", "Keswick", "Lunch in Keswick, a market town ringed by fells, with cafés, pubs and shops around the Moot Hall in the market square.")
              + stop("2:30pm", "Allow 30 to 45 minutes", "Castlerigg Stone Circle",
                   "A ring of standing stones on a natural plateau above Keswick, with views towards Helvellyn and High Seat.",
                   "It's a five minute drive from Keswick and free to visit, with parking in a small roadside lay-by.")
              + stop("4:00pm", "Allow 1 hour", "Keswick Launch",
                   "A boat trip round Derwentwater, with Catbells rising from the far shore. A full circuit takes about 50 minutes, and you can hop off at the landing stages for a walk along the shore.",
                   "The launch sails less often in winter and not at all in some months, so check times with Keswick Launch before you go."))
        + group("Evening", stop("6:30pm", "", "Lake District Castle Inn Hotel &amp; Spa",
              "Spend your second night by Bassenthwaite Lake, under 15 minutes from Keswick, which makes it the natural base for the northern Lakes. Have a swim in the indoor pool, then a Cumbrian ale in the Castle Inn Tavern, where the garden looks out to Skiddaw.")),
        fig("keswick-and-derwentwater-aerial", "Keswick and Derwentwater from the air", "Photo: Lieven Smits, CC BY-SA 4.0", "Keswick and Derwentwater from the air")
        + fig("castlerigg-stone-circle", "Castlerigg: standing stones under a ring of fells", "Photo: HeritageDaily, CC BY-SA 4.0", "Castlerigg Stone Circle with the fells behind")
        + fig("castle-inn-terrace-fells", "Castle Inn's garden, fells for company", "", "The garden terrace at Lake District Castle Inn Hotel &amp; Spa"),
        flip=True),
    day("two-day3", 3, "A walk before home",
        group("Morning",
              stop("9:30am", "Allow 2 to 3 hours", "Catbells or Whinlatter",
                   "Climb Catbells above Derwentwater: the path is short but steep, with a little scrambling near the top, and the views over Derwentwater open up as you climb. For something gentler, try the forest trails at Whinlatter, a short drive from Castle Inn.",
                   "Parking at the foot of Catbells is very limited, so when the launch is running, take it to Hawse End and walk from the jetty.")
              + stop("12:30pm", "Allow 30 minutes", "Ashness Bridge",
                   "Stop at the old packhorse bridge for the famous view over Derwentwater to Skiddaw, a favourite with photographers, then head home.")),
        fig("catbells-and-derwentwater", "Catbells rising above Derwentwater", "Photo: RKL, CC BY-SA 2.0", "Catbells above Derwentwater")),
)

# ------------------------------------------------------------------ attractions (on the page for now; pages of their own later)

attractions = [
    ("Windermere Lake Cruises", "Bowness, Ambleside and Lakeside", "Boat trips across Windermere, with hop on, hop off tickets."),
    ("Orrest Head", "Windermere", "A short climb from Windermere village to a wide view over the lake."),
    ("Dove Cottage and the Wordsworth Museum", "Grasmere", "William Wordsworth's home from 1799 to 1808. Check opening times."),
    ("Beatrix Potter's Hill Top", "Near Hawkshead", "Her farmhouse home, now cared for by the National Trust. Check opening times."),
    ("Windermere Jetty Museum", "Bowness", "The museum of boats, steam and stories, and a good one for a rainy day."),
    ("Castlerigg Stone Circle", "Near Keswick", "Standing stones on a plateau above Keswick, with views to Helvellyn and High Seat."),
    ("Keswick Launch", "Derwentwater", "A boat trip round the lake, with stops for walks along the shore. Fewer sailings in winter."),
    ("Catbells", "Derwentwater", "A short, steep climb above Derwentwater, with a little scrambling near the top."),
]
attr_html = "".join(f'<div class="attr"><h4>{n}</h4><div class="meta">{p}</div><p>{d}</p></div>' for n, p, d in attractions)

# ------------------------------------------------------------------ FAQs

faqs = [  # round 2 (Bianca, 1 Dec): twelve, more of them answering where to stay
    ("What can I do with one night in the Lake District?", "Walk up Orrest Head for a view over Windermere, take a lake cruise from Bowness to Ambleside, then spend the evening at Low Wood Bay Resort &amp; Spa on the shore of Windermere or over a candlelit dinner at Wild Boar Estate. Before heading home, stop in Grasmere for Wordsworth's Dove Cottage (check opening times)."),
    ("Is two nights enough for the Lake District?", "Yes. Two nights is enough to see both the south and north Lakes: Hill Top, Hawkshead and Tarn Hows first, then Grasmere, Keswick, Castlerigg Stone Circle and Derwentwater, with a walk up Catbells before you leave. Spend the first night near Windermere and the second near Keswick."),
    ("Is the Lake District good for a weekend break?", "Yes. Arrive on Friday evening, spend Saturday around Windermere and Ambleside, and on Sunday morning walk round Grasmere village and pick up Grasmere Gingerbread before the drive home. Windermere station links to the West Coast Main Line at Oxenholme, and the M6 runs along the edge of the national park."),
    ("Where is the best place to stay for exploring Windermere?", "Low Wood Bay Resort &amp; Spa sits on the shore of Windermere, with a spa rated 5 Bubbles and lake view infinity pools. Wild Boar Estate is a traditional inn under 10 minutes from Bowness, with ancient woodland behind it. Both put Bowness, Ambleside and Grasmere within easy reach."),
    ("What is the best base for visiting Keswick and Derwentwater?", "Lake District Castle Inn Hotel &amp; Spa, near Bassenthwaite Lake and less than 15 minutes from Keswick. Derwentwater, Catbells, Castlerigg Stone Circle and Whinlatter Forest are all close by."),
    ("Can you explore the Lake District from one hotel?", "You can see a lot from one base, but the Lakes are bigger than they look on a map. For both the south and the north, split two nights between a hotel near Windermere and Lake District Castle Inn Hotel &amp; Spa near Keswick, so neither day starts with a long drive."),
    ("Which Lake District hotels have spa facilities?", "Low Wood Bay Resort &amp; Spa has a spa rated 5 Bubbles by the Good Spa Guide, with lake view infinity pools and a fellside sauna. Lake District Castle Inn Hotel &amp; Spa has an indoor pool, sauna, steam room and hot tub, with Thalgo treatments."),
    ("What is the best Lake District itinerary for couples?", "A night by Windermere: Orrest Head in the morning, lunch in Bowness, a lake cruise to Ambleside, then the spa and dinner at Low Wood Bay Resort &amp; Spa, or a candlelit dinner at Wild Boar Estate. Add Grasmere the next morning."),
    ("Where is Wild Boar Estate in the Lake District?", "Wild Boar Estate is near Windermere, under 10 minutes from Bowness, with ancient woodland and a tarn behind it. It has its own microbrewery and the Grill &amp; Smokehouse restaurant, and Beatrix Potter's Hill Top and Dove Cottage are both within easy reach."),
    ("What can I do in the Lake District when it rains?", "Spend the day in a spa, such as the thermal spa at Low Wood Bay, or visit Windermere Jetty Museum. Beatrix Potter's Hill Top is another option (check opening times)."),
    ("When is the best time to visit the Lake District?", "Any time of year. Spring and summer bring the longest days for walks and boat trips. Autumn and winter are quieter, with emptier paths."),
    ("What is the best short walk in the Lake District?", "Orrest Head, about 20 minutes up from Windermere village, looks out over Windermere. For something bigger, climb Catbells above Derwentwater."),
]
faq_html = "".join(f"<details{' open' if i == 0 else ''}><summary>{q}</summary><p>{a}</p></details>" for i, (q, a) in enumerate(faqs))

# the FAQs as FAQPage structured data (Google's FAQ rich result), from the same questions and answers as the page
faq_schema = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
    {"@type": "Question", "name": htmllib.unescape(q),
     "acceptedAnswer": {"@type": "Answer", "text": htmllib.unescape(re.sub(r"<[^>]+>", "", a))}} for q, a in faqs]},
    ensure_ascii=False)

# ------------------------------------------------------------------ hotels (names and place lines as each hotel's CBH page)

hotels = [
    ("low-wood-bay-from-the-water", "Low Wood Bay Resort &amp; Spa", "Lake District National Park (Lake Windermere)", "On the shore of Windermere, with a spa rated 5 Bubbles and lake view infinity pools. Dinner is at The W or Blue Smoke on the Bay. Ambleside, Bowness and Grasmere are all a short drive, which makes it a natural base for the south Lakes."),
    ("wild-boar-exterior", "Wild Boar Estate", "Lake District National Park (Windermere)", "A traditional inn under 10 minutes from Bowness, with ancient woodland and a tarn behind it. Dinner is by candlelight in the Grill &amp; Smokehouse, with ales from its own microbrewery. Hill Top, Hawkshead and Dove Cottage are all within easy reach."),
    ("castle-inn-lawn", "Lake District Castle Inn Hotel &amp; Spa", "Bassenthwaite/Keswick, Lake District", "Set in gardens by Bassenthwaite Lake, under 15 minutes from Keswick. Derwentwater, Catbells and Whinlatter are close by, so it's the base for the north Lakes. After a day on the fells there's the indoor pool and spa, then a Cumbrian ale in the Castle Inn Tavern."),
]
# each hotel's CBH page (all three confirmed, Scott, 1 Dec); the thumbnails and the Details buttons open it in a new tab
HOTEL_URL = {
    "Low Wood Bay Resort &amp; Spa": "https://classicbritishhotels.com/hotels/low-wood-bay-resort-spa/",
    "Wild Boar Estate": "https://classicbritishhotels.com/hotels/wild-boar-estate/",
    "Lake District Castle Inn Hotel &amp; Spa": "https://classicbritishhotels.com/hotels/lake-district-castle-inn-hotel-spa/",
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
    ("Low Wood Bay Resort &amp; Spa", "Lakeside stays, spa breaks and exploring Windermere", "Windermere, Bowness, Ambleside, Grasmere"),
    ("Wild Boar Estate", "Woodland surroundings, dining experiences and traditional inn charm", "Windermere, Bowness, Hawkshead, Hill Top"),
    ("Lake District Castle Inn Hotel &amp; Spa", "Exploring Keswick, Bassenthwaite and the northern Lakes", "Keswick, Derwentwater, Catbells, Whinlatter"),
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
    "swim": "M3 17c3 0 3-2 6-2s3 2 6 2 3-2 6-2M3 21c3 0 3-2 6-2s3 2 6 2 3-2 6-2M15 7a2 2 0 1 0 0-.01M8 13l4-5 3 3",
}


def icon(name):
    return (f'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="{ICONS[name]}" fill="none" stroke="currentColor" '
            f'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>')


tips = [
    ("ticket", "Dove Cottage visits are by timed ticket, so booking ahead helps in summer and the school holidays."),
    ("bus", "Car parks in Bowness, Ambleside and Keswick get busy in summer. The 555 bus links Windermere, Ambleside, Grasmere and Keswick, and the boats link Bowness and Ambleside."),
    ("rain", "The weather on the fells turns quickly, so waterproofs and walking boots come in handy, even on short walks."),
    ("dinner", "Dinner can be booked with your room, which helps at weekends."),
    ("calendar", "Opening days at Hill Top and Dove Cottage change through the year, so it's best to check before you go."),
    ("swim", "Fancy a wild swim in Bassenthwaite Lake? Licences are available at Castle Inn reception."),
]
tip_html = "".join(f'<li class="tip">{icon(i)}<span>{t}</span></li>' for i, t in tips)

# ------------------------------------------------------------------ more itineraries / more inspiration
# every tile has a photo (Scott, 28 Nov); the Cotswolds tile is the village aerial Scott sent (30 Nov)

# the six cards link to live CBH pages, the whole card clickable, same tab (internal links). Until the Yorkshire,
# Cotswolds and Scotland itineraries exist, those cards go to the region's hotels page with "View hotels" (Scott, 2 Dec)
def tile(href, photo, label, small=""):
    s = f"<small>{small}</small>" if small else ""
    return f'<a class="tile" href="{href}" style="background-image:url({img(photo)})"><span>{label}{s}</span></a>'


itin_tiles = (
    tile("https://classicbritishhotels.com/location/hotels-in-yorkshire/", "hebden-bridge-canal", "Yorkshire itineraries", "View hotels")
    + tile("https://classicbritishhotels.com/location/hotels-in-the-cotswolds/", "cotswolds-village-aerial", "Cotswolds itineraries", "View hotels")
    + tile("https://classicbritishhotels.com/location/hotels-in-scotland/", "destination-edinburgh-scotland", "Scotland itineraries", "View hotels")
)
insp_tiles = (
    tile("https://classicbritishhotels.com/location/hotels-in-the-lake-district/", "low-wood-bay-aerial", "Lake District hotels")
    + tile("https://classicbritishhotels.com/offer-category/spa-breaks/", "castle-inn-indoor-pool", "Spa &amp; Wellness")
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
.jump .pill{{font-size:13px;padding:10px 22px}}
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
.route{{margin-top:40px}}.routemap{{aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#e9eee4}}.routemap iframe{{width:100%;height:100%;border:0;display:block}}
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
.gallery{{display:grid;grid-template-columns:2fr 1fr 1fr;grid-auto-rows:210px;gap:12px;margin-top:26px}}.gallery img{{width:100%;height:100%;object-fit:cover;border-radius:12px}}.gallery .big{{grid-row:span 2}}
details{{border-bottom:1px solid var(--line);padding:18px 0}}summary{{cursor:pointer;font-family:{SERIF};font-size:24px;font-weight:300;list-style:none;display:flex;justify-content:space-between;align-items:center}}
summary::-webkit-details-marker{{display:none}}summary::after{{content:"+";font-family:{SANS};font-size:26px;font-weight:300}}details[open] summary::after{{content:"\\2212"}}details p{{margin:10px 0 0;color:#585858}}
.tiles{{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:26px}}
.tile{{position:relative;height:220px;border-radius:12px;overflow:hidden;background:center/cover no-repeat #2b2b28;display:flex;align-items:flex-end;justify-content:center;text-decoration:none}}
.tile::after{{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.72),rgba(0,0,0,.25) 55%,rgba(0,0,0,0) 80%)}}
.tile span{{position:relative;z-index:1;color:#fff;font-family:{SERIF};font-size:28px;font-weight:400;text-align:center;padding:0 16px 22px;line-height:1.15;text-shadow:0 1px 10px rgba(0,0,0,.35)}}.tile small{{display:block;font-family:{SANS};font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-top:8px;color:var(--gold)}}
section.block{{padding:70px 0 10px}}
.social{{text-align:center;margin-top:70px}}.social p{{font-size:15px;color:var(--grey);margin:0 0 14px}}.socials{{display:flex;justify-content:center;gap:12px}}.socials a{{width:40px;height:40px;border-radius:50%;background:var(--ink);color:#fff;display:flex;align-items:center;justify-content:center}}.socials svg{{width:20px;height:20px;fill:currentColor}}
footer{{margin-top:90px;background:var(--ink);color:#bdbdbd;text-align:center;padding:40px;font-size:14px}}
@media(max-width:900px){{header{{padding:10px 16px}}.search,nav.main{{display:none}}header .pill{{margin-left:auto}}.wrap{{padding:0 16px}}.hero{{height:380px}}h1{{font-size:42px}}
.split,.cards,.tiles,.thumbs,.daybody{{grid-template-columns:1fr;gap:24px}}.day.flip .daylist{{order:1}}.day.flip .dayimgs{{order:2}}.dayimgs{{padding-top:0}}.dayno{{font-size:44px}}
.attractions{{grid-template-columns:1fr 1fr}}.compare thead{{display:none}}.compare tr{{display:block;padding:16px 0;border-bottom:1px solid var(--line)}}.compare td{{display:block;padding:2px 0;border:0}}.compare td:first-child{{margin-bottom:6px}}.compare td:nth-child(2)::before,.compare td:nth-child(3)::before{{display:block;color:var(--gold);font-size:11.5px;font-weight:600;text-transform:uppercase;margin:8px 0 2px}}.compare td:nth-child(2)::before{{content:"Best suited to"}}.compare td:nth-child(3)::before{{content:"Your base for"}}.tips ul{{grid-template-columns:1fr}}.gallery{{grid-template-columns:1fr 1fr}}}}
@media print{{.routemap,.livemap{{display:none}}.route{{margin-top:24px}}#map .mapwrap{{grid-template-columns:1fr}}}}
"""

html = f"""<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lake District Itineraries: 1 &amp; 2-Night Breaks | Classic British Hotels</title>
<meta name="description" content="Discover our Lake District itineraries for one or two nights. Explore Windermere, Grasmere and Keswick, and choose the ideal hotel base for your stay.">
<meta property="og:type" content="article"><meta property="og:site_name" content="Classic British Hotels"><meta property="og:title" content="Lake District Itineraries: One and Two-Night Breaks"><meta property="og:description" content="Discover our Lake District itineraries for one or two nights. Explore Windermere, Grasmere and Keswick, and choose the ideal hotel base for your stay."><meta property="og:image" content="https://classicbritishhotels.com/wp-content/uploads/2026/03/low-wood-bay-resort-windermere-aerial-view-001_web.jpg">
<script type="application/ld+json">{faq_schema}</script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Lato:wght@300;400;700&display=swap">
<style>{css}</style><style>{lake_map.CSS}</style></head><body>
<div class="note">Working draft of the Lake District itinerary page for review, round 2 (Lee and Bianca's notes, facts checked): layout and copy draft, not live. Credited photos are Creative Commons placeholders.</div>
<header><a class="logo" href="#"><img src="{logo}" alt="Classic British Hotels &amp; Resorts"></a>
<div class="search">Search hotels <svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 15l6 6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></div>
<nav class="main"><a class="dd" href="#">Hotels</a><a class="dd" href="#">Offers &amp; Inspiration</a><a class="dd" href="#">Meetings</a><a href="#">Gifts</a></nav>
<a class="pill" href="#">Book now</a></header>
<div class="wrap">
<div class="crumb">Home<i>/</i>Travel Guide<i>/</i><b>Lake District Itineraries</b></div>
<div class="hero" style="background-image:url('{img("low-wood-bay-aerial")}')"></div>
<div class="titleblock"><div class="eyebrow">Travel guide</div><h1>Lake District Itineraries: One and Two-Night Breaks</h1>
<p class="sub">Your stay in the Lake District, with itineraries for a one or two night break based at one of our hotels.</p>
<div class="jump"><a class="pill outline" href="#one">1 night</a><a class="pill outline" href="#two">2 nights</a><a class="pill outline" href="#rain">Rainy day</a><a class="pill outline" href="#attractions">Attractions</a><a class="pill outline" href="#map">Map</a><a class="pill outline" href="#stay">Where to stay</a><a class="pill outline" href="#tips">Top tips</a><a class="pill outline" href="#faqs">FAQs</a></div></div>
<section class="about" id="about"><h2>About the Lake District</h2>
<p>The Lake District is a UNESCO World Heritage Site, with Windermere, England's largest natural lake, at its heart, and three of our hotels to explore it from.</p>
<p>In spring there are the daffodils that William Wordsworth (the poet behind “I Wandered Lonely as a Cloud”) wrote about, and in autumn the bracken on the fells turns russet. Winter is quieter, with emptier paths and, often, snow on the high fells.</p><p>Windermere has its own station, linked to the West Coast Main Line at Oxenholme, and the M6 runs past Kendal and Penrith, on the park's eastern side.</p>
<dl class="quick"><dt>Best for</dt><dd>Walkers, couples, spa lovers</dd><dt>Ideal stay</dt><dd>1 to 2 nights</dd><dt>Covers</dt><dd>Windermere, Bowness, Ambleside, Grasmere, Keswick, Derwentwater, Bassenthwaite Lake</dd><dt>Highlights</dt><dd>Orrest Head, Windermere Lake Cruises, Dove Cottage, Castlerigg Stone Circle, Catbells</dd></dl>
<div class="thumbs">{thumbs}</div></section>
<section class="itin" id="one"><div class="head"><div class="eyebrow">Itinerary</div><h2>One night in the Lake District</h2><p>A night by Windermere: a walk and a lake cruise, then the evening at a lakeside spa or a traditional inn.</p><p class="fit">Best for couples and spa lovers. Short on time? Keep Orrest Head and the lake cruise.</p></div>{"".join(one_night)}<div class="cta"><a class="pill" href="#stay">Choose your hotel</a></div></section>
<section class="itin" id="two"><div class="head"><div class="eyebrow">Itinerary</div><h2>Two nights in the Lake District</h2><p>Beatrix Potter country west of Windermere, then Grasmere, Keswick and Derwentwater in the north.</p><p class="fit">Best for walkers and first time visitors. Short on time? Keep Castlerigg and the walk up Catbells.</p></div>{"".join(two_nights)}<div class="cta"><a class="pill" href="#stay">Choose your hotel</a></div></section>
<div class="split" id="rain"><div class="strip">{fig("castle-inn-indoor-pool", "Rain outside, warm water in", "", "The indoor pool at Lake District Castle Inn Hotel &amp; Spa")}{fig("castle-inn-spa-relaxation", "Somewhere to wait out a downpour", "", "The spa relaxation room at Lake District Castle Inn Hotel &amp; Spa")}</div>
<div><div class="eyebrow">If it rains</div><h2>Rainy day alternative</h2><p>Spend the afternoon in the thermal spa at Low Wood Bay, or the indoor pool and steam room at Lake District Castle Inn Hotel &amp; Spa. Windermere Jetty Museum in Bowness suits a wet day too, as does Beatrix Potter's Hill Top near Hawkshead (check opening times).</p></div></div>
<section class="block" id="attractions"><div class="center"><div class="eyebrow">What to see</div><h2>Top attractions</h2></div><div class="attractions">{attr_html}</div></section>
<section class="block center" id="map"><div class="eyebrow">The route</div><h2>Map</h2><div class="mapwrap">{lake_map.live()}{lake_map.legend()}</div></section>
<section class="block" id="stay"><div class="center"><div class="eyebrow">Where to stay</div><h2>Our hotels in the Lake District</h2></div>{compare_html}<div class="cards">{cards}</div></section>
<section class="block tips" id="tips"><div class="center"><div class="eyebrow">Good to know</div><h2>Top tips</h2></div><ul>{tip_html}</ul></section>
<section class="block"><div class="center"><div class="eyebrow">Gallery</div><h2>The Lakes, our way</h2></div><div class="gallery"><img class="big" src="{img("low-wood-bay-lime-room-lake-view-bath")}" alt="A lake view room with a feature bath at Low Wood Bay Resort &amp; Spa"><img src="{img("low-wood-bay-blue-smoke-restaurant")}" alt="Blue Smoke on the Bay at Low Wood Bay Resort &amp; Spa"><img src="{img("wild-boar-dining")}" alt="Dining at Wild Boar Estate"><img src="{img("wild-boar-local-ales")}" alt="Local ales at Wild Boar Estate"><img src="{img("castle-inn-four-poster-room")}" alt="A canopied bedroom at Lake District Castle Inn Hotel &amp; Spa"></div></section>
<section class="block" id="faqs"><div class="center"><div class="eyebrow">Good to know</div><h2>Lake District FAQs</h2></div>{faq_html}</section>
<section class="block"><div class="center"><div class="eyebrow">Plan your next break</div><h2>More itineraries</h2></div><div class="tiles">{itin_tiles}</div></section>
<section class="block"><div class="center"><div class="eyebrow">Ideas for your stay</div><h2>More inspiration</h2></div><div class="tiles">{insp_tiles}</div></section>
</div>{social_html}
<footer>Classic British Hotels &amp; Resorts · draft for review</footer></body></html>"""
OUT.write_text(html)
print(OUT, len(html) // 1024, "KB")
