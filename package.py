"""Package an existing standalone build with its embed demo and player guide."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent
with ZipFile(root / "Taiyaki-Rush.zip", "w", compression=ZIP_DEFLATED) as archive:
    for name in ["dist/taiyaki-rush.html", "dist/demo.html", "README.md"]:
        archive.write(root / name, Path(name).name)
