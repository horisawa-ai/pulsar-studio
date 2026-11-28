#!/usr/bin/env python3
"""Render the offline precache after building dist. Uses only Python's standard library."""
import argparse
import base64
import hashlib
import json
from pathlib import Path

scripts = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description="Gerar o cache offline da Central de criação da Pulsar.")
parser.add_argument("dist", nargs="?", type=Path, default=scripts.parent)
args = parser.parse_args()
root = args.dist.resolve()

required = ("index.html", "app.js", "manifest.webmanifest")
for filename in required:
    if not (root / filename).is_file():
        parser.error(f"Arquivo necessário ausente em dist: {filename}")

entries = []
revision = hashlib.sha256()
template = (scripts / "sw.template.js").read_text(encoding="utf-8")
revision.update(template.encode("utf-8"))
size = 0
for path in sorted(root.rglob("*")):
    relative = path.relative_to(root)
    if not path.is_file() or relative.as_posix() == "sw.js" or any(part.startswith(".") for part in relative.parts):
        continue
    content = path.read_bytes()
    size += len(content)
    digest = hashlib.sha256(content).digest()
    name = relative.as_posix()
    revision.update(name.encode("utf-8") + b"\0" + digest)
    integrity = "sha256-" + base64.b64encode(digest).decode("ascii")
    entries.append([name, integrity])
version = revision.hexdigest()[:16]
rendered = template.replace("BUILD_FILES", json.dumps(entries, ensure_ascii=False, separators=(",", ":")))
rendered = rendered.replace("BUILD_KEY", version)
(root / "sw.js").write_text(rendered, encoding="utf-8")
print(f"Cache offline {version}: {len(entries)} arquivos, {size} bytes.")
