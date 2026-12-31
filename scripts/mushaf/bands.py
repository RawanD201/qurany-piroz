"""The bands of the app that are pictures, for /mushaf/: mushaf/data/{arabesque,band-*}.png.

  bands.py           needs pymupdf

Each is the app's own surah_frame*.png, dot for dot, laid on the white of the page and kept as plain RGB, which a PDF
takes as it is. arabesque.png is the band of the print itself; two of the page frames are cut from it too."""
import os
import fitz
APP=os.path.expanduser('~/Technical Projects Local/Flutter Projects/qurani_piroz_partuki_xwda/assets/mushaf/')
SITE=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../mushaf/data'))
for name,of in (('band-cream','_madinah_cream'),('band-night','_night'),('band-green','_green'),('band-sepia','_sepia'),('band-teal','_teal'),('arabesque','')):
    p=fitz.Pixmap(f'{APP}surah_frame{of}.png')
    if p.alpha:
        s=bytearray(p.samples_mv); out=bytearray(p.width*p.height*3)
        a=s[3::4]
        # pymupdf keeps the colours already multiplied by how solid they are, so white is only added to them
        for c in range(3): out[c::3]=bytes(min(255,x+255-y) for x,y in zip(s[c::4],a))
        p=fitz.Pixmap(fitz.csRGB,p.width,p.height,bytes(out),False)
    p.save(f'{SITE}/{name}.png'); print(name,p.width,p.height,p.n,os.path.getsize(f'{SITE}/{name}.png'))
