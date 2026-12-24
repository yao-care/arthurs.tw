#!/usr/bin/env python3
"""把 LINE Seed TW ExtraBold 轉成本站建置用的母檔 assets/fonts/arthurs-heading-full.woff2。

只在換字型或字型出新版時跑一次；平常新增文章、改標題都不用跑，
每次建置由 scripts/heading-font.mjs 從母檔切出全站標題實際用到的字。

來源：LINE Seed TW ExtraBold（SIL OFL 1.1，https://seed.line.me/index_tw.html）。
OFL 保留字型名「LINE Seed TW」，改作版不得沿用，所以母檔改名為 Arthurs Heading，字全部保留。
授權全文在 public/fonts/OFL.txt，隨網站一起公開。

用法：python3 scripts/build-heading-font.py <LINESeedTW_TTF_Eb.ttf>
相依：fonttools、brotli（網站建置不需要）。
"""
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

OUT = "assets/fonts/arthurs-heading-full.woff2"
font = TTFont(sys.argv[1])
opt = subset.Options(layout_features=["kern", "liga", "palt", "halt"], hinting=False, name_IDs=["*"], notdef_outline=True)
s = subset.Subsetter(opt)
s.populate(unicodes=list(font.getBestCmap()))
s.subset(font)
for r in font["name"].names:
    if r.nameID in (1, 3, 4, 16):
        r.string = "Arthurs Heading"
    elif r.nameID == 6:
        r.string = "ArthursHeading-ExtraBold"
font.flavor = "woff2"
font.save(OUT)
print(OUT, len(font.getBestCmap()), "字")
