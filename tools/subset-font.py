"""把 Noto Sans TC（可變字重）縮減成遊戲實際用到的字，輸出兩個字重的 woff2。

用法（需要 pip install fonttools brotli）：
  1. 下載 NotoSansTC[wght].ttf（OFL 授權）：
     https://github.com/google/fonts/raw/main/ofl/notosanstc/NotoSansTC%5Bwght%5D.ttf
  2. python tools/subset-font.py 字體檔路徑
  3. 輸出在 public/fonts/ ；新增了新的中文字之後再執行一次即可。
沒有被收進去的字（例如學生暱稱裡的冷僻字）會自動改用系統字體，不會顯示成方框。
"""
import glob, os, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

src = sys.argv[1]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(root, "public", "fonts")
os.makedirs(out, exist_ok=True)

# 收集所有網頁用到的字 + 基本 ASCII + 全形標點
chars = set(chr(c) for c in range(0x20, 0x7F))
for f in glob.glob(os.path.join(root, "public", "*.html")):
    chars |= set(open(f, encoding="utf-8").read())
chars |= set("，。、；：？！「」『』（）《》〈〉…—·～　0123456789")
chars = {c for c in chars if c not in "\r\n\t"}
print("字數：", len(chars))

for wght, name in ((500, "NotoSansTC-500"), (800, "NotoSansTC-800")):
    font = TTFont(src)
    font = instancer.instantiateVariableFont(font, {"wght": wght})
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["kern", "locl", "vert", "vrt2"]
    opts.name_IDs = [1, 2, 3, 4, 6]
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(text="".join(sorted(chars)))
    sub.subset(font)
    path = os.path.join(out, name + ".woff2")
    font.flavor = "woff2"
    font.save(path)
    print(name, os.path.getsize(path) // 1024, "KB")
