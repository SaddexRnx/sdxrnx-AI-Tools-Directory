"""Tidy the category pages: drop filler and duplicates, sort, and fix counts.

Run from the repository root:  python3 scripts/clean.py
Safe to run again: a clean directory comes out unchanged.
"""
import glob
import os
import re

ROW = re.compile(r"^\| \*\*(?P<name>.*?)\*\* \| (?P<desc>.*) \| (?P<price>[^|]*?) \| (?P<link>[^|]*?) \|\s*$")
URL = re.compile(r"\((https?://[^)\s]+)\)")

# Entries that were generated to fill the list and describe nothing real.
FILLER_NAME = re.compile(r"^(AI )?Tool \d+$", re.I)
FILLER_TEXT = ("Specialized ai ", "AI-powered academic research tool for specialized applications")

# Addresses that aren't the maker's real site.
HOSTS = {
    "https://amazonwebservices.com": "https://aws.amazon.com",
    "https://microsoftazure.com": "https://azure.microsoft.com",
    "https://stabilityai.com": "https://stability.ai",
    "https://huggingface.com": "https://huggingface.co",
}


def read(path):
    for line in open(path, encoding="utf-8"):
        if not line.startswith("| **"):
            continue
        m = ROW.match(line)
        if not m:
            raise SystemExit(f"{path}: can't read this row:\n{line}")
        row = m.groupdict()
        url = URL.search(row["link"])
        row["url"] = url.group(1) if url else ""
        for wrong, right in HOSTS.items():
            if row["url"] == wrong or row["url"].startswith(wrong + "/"):
                row["url"] = right + row["url"][len(wrong):]
        if row["desc"].strip() in ("•", "No description available.", ""):
            hf = re.match(r"https://huggingface\.co/([^/]+)/[^/]+$", row["url"])
            row["desc"] = f"Model by {hf.group(1)} on Hugging Face" if hf else ""
        hf = re.match(r"AI model .* from (.+) on Hugging Face Hub$", row["desc"])
        if hf:
            row["desc"] = f"Model by {hf.group(1)} on Hugging Face"
        # The same two sentences were pasted on hundreds of tools. No text beats empty text.
        if "is an advanced AI-powered tool designed to enhance productivity and streamline" in row["desc"]:
            row["desc"] = ""
        row["category"] = os.path.basename(path)[:-3]
        yield row


def filler(row):
    return bool(FILLER_NAME.match(row["name"])) or row["desc"].startswith(FILLER_TEXT) or "//example.com" in row["url"]


def score(row):
    """Which copy of a duplicate to keep: a deep link, a real category, a fuller text."""
    path = re.sub(r"https?://[^/]+/?", "", row["url"])
    return (bool(row["url"]), row["category"] != "Miscellaneous", bool(path), len(row["desc"]))


def main():
    files = sorted(glob.glob("categories/*.md"))
    rows = [r for f in files for r in read(f)]
    real = [r for r in rows if not filler(r)]
    best = {}
    for r in real:
        key = re.sub(r"[^\w]+", "", r["name"].lower()) or r["name"]
        if key not in best or score(r) > score(best[key]):
            best[key] = r
    kept = list(best.values())

    for f in files:
        slug = os.path.basename(f)[:-3]
        title = re.search(r"^# \W*(.+?) Tools Directory$|^# (.+)$", open(f, encoding="utf-8").read(), re.M)
        title = (title.group(1) or title.group(2)).strip()
        mine = sorted((r for r in kept if r["category"] == slug), key=lambda r: r["name"].lower())
        out = [f"# {title}", "", f"{len(mine):,} tools. [Back to all categories](../README.md)", "",
               "| Tool | What it does | Price | Link |", "| :--- | :--- | :---: | :---: |"]
        for r in mine:
            price = re.sub(r"^[^\w]+", "", r["price"]).strip()
            link = f"[Visit]({r['url']})" if r["url"] else "No link yet"
            out.append(f"| **{r['name']}** | {r['desc']} | {price} | {link} |")
        open(f, "w", encoding="utf-8").write("\n".join(out) + "\n")
        print(f"{title}: {len(mine):,}")

    # the category tables in the main page and the translated pages
    counts = {os.path.basename(f)[:-3]: sum(r["category"] == os.path.basename(f)[:-3] for r in kept) for f in files}
    for page in ["README.md"] + sorted(glob.glob("??/README.md")):
        text = open(page, encoding="utf-8").read()
        new = re.sub(r"(categories/(\w+)\.md\) \| )[\d,]+( \|)",
                     lambda m: f"{m[1]}{counts[m[2]]:,}{m[3]}" if m[2] in counts else m[0], text)
        if new != text:
            open(page, "w", encoding="utf-8").write(new)
    print(f"\n{len(kept):,} tools. Removed {len(rows) - len(real):,} filler and {len(real) - len(kept):,} duplicates.")


if __name__ == "__main__":
    main()
