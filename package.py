"""Package an existing standalone build with its embed demo and player guide."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent
with ZipFile(root / "Taiyaki-Rush.zip", "w", compression=ZIP_DEFLATED) as archive:
    for name in ["dist/taiyaki-rush.html", "dist/demo.html", "README.md"]:
        archive.write(root / name, Path(name).name)

wix_html = root / "dist/taiyaki-rush-wix.html"
if wix_html.exists():
    with ZipFile(root / "Taiyaki-Rush-Wix.zip", "w", compression=ZIP_DEFLATED) as archive:
        for name in ["WIX.md", "wix/backend/taiyakiRush.js", "wix/append-routes.txt", "dist/taiyaki-rush-wix.html"]:
            archive.write(root / name, name)
        archive.write(wix_html, "Paste-Rush-HTML.txt")
