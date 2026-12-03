# Word's own names for the built-in headings are lower case ("heading 1"); the docx package writes "Heading 1",
# which Word accepts but other readers (pandoc, some CMS importers) don't take as a heading. Rename in place.
import sys, zipfile, shutil, os
p = sys.argv[1]; tmp = p + ".tmp"
with zipfile.ZipFile(p) as zi, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zo:
    for it in zi.infolist():
        if it.filename.endswith("/"): continue
        d = zi.read(it.filename)
        if it.filename == "word/styles.xml":
            d = d.decode().replace('w:val="Heading 1"', 'w:val="heading 1"').replace('w:val="Heading 2"', 'w:val="heading 2"').encode()
        zo.writestr(it, d)
shutil.move(tmp, p)
