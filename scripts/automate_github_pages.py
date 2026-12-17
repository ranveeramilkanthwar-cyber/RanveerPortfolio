#!/usr/bin/env python3
"""Automate GitHub Pages configuration and live verification across owned public repos.

Safe defaults:
- Dry-run audit unless `--apply` is passed.
- Uses IPv4-forced curl when available to avoid transient IPv6/TLS stalls on Windows,
  falling back cleanly to urllib on Linux/GitHub Actions.
- Never modifies private repos, empty repos, or custom Next.js/Vercel repos.
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import tempfile
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

OWNER = "ranveeramilkanthwar-cyber"
NOREPLY = f"253203581+{OWNER}@users.noreply.github.com"

# Backend/non-static apps deployed on Vercel/Render or requiring custom server setup.
SKIP_REPOS = {
    "RanveerPortfolio",
    "ranveeramilkanthwar-cyber",
    "BOTOSI-6",
    "insurance",
}


def run(cmd: list[str], cwd: str | None = None, timeout: int = 30) -> subprocess.CompletedProcess[str]:
    return subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)


def gh_json(endpoint: str):
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if token and os.environ.get("GITHUB_ACTIONS") == "true":
        try:
            url = f"https://api.github.com/{endpoint.lstrip('/')}"
            req = urllib.request.Request(
                url,
                headers={"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json", "User-Agent": "RanveerPagesBot"},
            )
            with urllib.request.urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except Exception:
            pass
    try:
        r = run(["gh", "api", endpoint], timeout=25)
    except (subprocess.TimeoutExpired, OSError):
        return None
    if r.returncode != 0:
        return None
    try:
        return json.loads(r.stdout)
    except Exception:
        return None


def verify_live_page(url: str) -> tuple[bool, str]:
    """Check whether URL returns HTTP 2xx/3xx and is NOT unbuilt TSX/JSX source."""
    if shutil.which("curl.exe") or shutil.which("curl"):
        curl_bin = shutil.which("curl.exe") or "curl"
        for _ in range(2):
            try:
                r = run([curl_bin, "-4", "-sL", "-o", "-", "-w", "\n__CODE:%{http_code}__", "--max-time", "10", url], timeout=15)
            except (subprocess.TimeoutExpired, OSError):
                continue
            if r.returncode == 0 and "\n__CODE:" in r.stdout:
                body, meta = r.stdout.rsplit("\n__CODE:", 1)
                code = meta.split("__", 1)[0].strip()
                if code.startswith(("2", "3")):
                    if ('src="/src/main.' in body or 'src="./src/main.' in body or 'src="./index.tsx"' in body or 'src="/index.tsx"' in body):
                        return False, f"HTTP {code} (UNBUILT_SRC)"
                    return True, f"HTTP {code}"
                return False, f"HTTP {code}"
    # Fallback pure Python with retry (Ubuntu GitHub Actions / environments without curl)
    for _ in range(2):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 RanveerPagesBot"})
            with urllib.request.urlopen(req, timeout=10) as resp:
                code = resp.status
                body = resp.read(32768).decode("utf-8", errors="ignore")
                if ('src="/src/main.' in body or 'src="./src/main.' in body or 'src="./index.tsx"' in body or 'src="/index.tsx"' in body):
                    return False, f"HTTP {code} (UNBUILT_SRC)"
                return 200 <= code < 400, f"HTTP {code}"
        except urllib.error.HTTPError as e:
            return False, f"HTTP {e.code}"
        except Exception:
            continue
    return False, "TIMEOUT"


def vite_workflow_yaml(repo: str, branch: str) -> str:
    return f"""name: Build & Deploy to GitHub Pages

on:
  push:
    branches: ["{branch}"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages-{repo}"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
      - run: npm install --legacy-peer-deps
      - run: npx vite build --base=/{repo}/
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: "./dist"

  deploy:
    needs: build
    environment:
      name: github-pages
      url: ${{{{ steps.deployment.outputs.page_url }}}}
    runs-on: ubuntu-latest
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
"""


def static_workflow_yaml(repo: str, branch: str, path: str = ".") -> str:
    return f"""name: Deploy Static Site to GitHub Pages

on:
  push:
    branches: ["{branch}"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages-{repo}"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: "{path}"

  deploy:
    needs: build
    environment:
      name: github-pages
      url: ${{{{ steps.deployment.outputs.page_url }}}}
    runs-on: ubuntu-latest
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
"""


def push_workflow_sparse(name: str, branch: str, yml_content: str, msg: str) -> None:
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        rdir = os.path.join(tmp, name)
        run(["git", "clone", "--filter=blob:none", "--no-checkout", "--depth", "1", f"https://github.com/{OWNER}/{name}.git", rdir])
        run(["git", "-C", rdir, "config", "--local", "user.name", OWNER])
        run(["git", "-C", rdir, "config", "--local", "user.email", NOREPLY])
        run(["git", "-C", rdir, "sparse-checkout", "init", "--cone"])
        run(["git", "-C", rdir, "sparse-checkout", "set", ".github/workflows"])
        run(["git", "-C", rdir, "checkout", branch])
        wf_dir = os.path.join(rdir, ".github", "workflows")
        os.makedirs(wf_dir, exist_ok=True)
        wf_path = os.path.join(wf_dir, "deploy-pages.yml")
        old = open(wf_path, encoding="utf-8", errors="replace").read() if os.path.exists(wf_path) else ""
        if old.strip() == yml_content.strip():
            return
        with open(wf_path, "w", encoding="utf-8", newline="\n") as f:
            f.write(yml_content)
        run(["git", "-C", rdir, "add", ".github/workflows/deploy-pages.yml"])
        run(["git", "-C", rdir, "commit", "-m", msg])
        run(["git", "-C", rdir, "push", "origin", branch])


def inspect_repo(repo_obj: dict) -> dict:
    name = repo_obj["name"]
    branch = repo_obj["default_branch"]
    if repo_obj.get("private") or name in SKIP_REPOS:
        return {"name": name, "status": "SKIPPED"}
    url = f"https://{OWNER}.github.io/{name}/"
    pages = gh_json(f"repos/{OWNER}/{name}/pages")
    ok, detail = verify_live_page(url)
    names = []
    sub_static = None
    if not ok:
        root = gh_json(f"repos/{OWNER}/{name}/contents")
        names = [x["name"] for x in root] if isinstance(root, list) else []
        if "index.html" not in names:
            for sub in ("dashboard", "frontend", "web-preview", "docs"):
                if sub in names and gh_json(f"repos/{OWNER}/{name}/contents/{sub}/index.html"):
                    sub_static = f"./{sub}"
                    break
    return {
        "name": name,
        "branch": branch,
        "pages": pages.get("build_type") if pages else "NONE",
        "ok": ok,
        "detail": detail,
        "has_index": "index.html" in names,
        "has_pkg": "package.json" in names,
        "sub_static": sub_static,
        "homepage": repo_obj.get("homepage") or "",
        "expected_url": url,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Audit & automate GitHub Pages across owned repos.")
    parser.add_argument("--apply", action="store_true", help="Automatically enable Pages/workflows for unconfigured deployable repos.")
    args = parser.parse_args()

    repos = gh_json(f"users/{OWNER}/repos?per_page=100&type=owner&sort=updated") or []
    with ThreadPoolExecutor(max_workers=8) as ex:
        results = list(ex.map(inspect_repo, repos))

    for r in results:
        if r.get("status") == "SKIPPED":
            continue
        mark = "OK" if r["ok"] else "WARN"
        print(f"[{mark:4s}] {r['name']:32s} pg={r['pages']:8s} {r['detail']:20s} hp={r['homepage'] or '-'}")
        if args.apply and not r["ok"]:
            name, branch = r["name"], r["branch"]
            if r["has_index"] and r["has_pkg"]:
                pkg = gh_json(f"repos/{OWNER}/{name}/contents/package.json")
                if pkg:
                    push_workflow_sparse(name, branch, vite_workflow_yaml(name, branch), "ci(pages): auto-configure Vite GitHub Pages deploy")
                    if r["pages"] == "NONE":
                        run(["gh", "api", "-X", "POST", f"repos/{OWNER}/{name}/pages", "-f", "build_type=workflow", "-f", f"source[branch]={branch}", "-f", "source[path]=/"])
                    else:
                        run(["gh", "api", "-X", "PUT", f"repos/{OWNER}/{name}/pages", "-f", "build_type=workflow"])
                    if not r["homepage"]:
                        run(["gh", "api", "-X", "PATCH", f"repos/{OWNER}/{name}", "-f", f"homepage={r['expected_url']}"])
                    print(f"  -> Auto-deployed Vite Pages workflow for {name}")
            elif r["has_index"] and r["pages"] == "NONE":
                run(["gh", "api", "-X", "POST", f"repos/{OWNER}/{name}/pages", "-f", "build_type=legacy", "-f", f"source[branch]={branch}", "-f", "source[path]=/"])
                if not r["homepage"]:
                    run(["gh", "api", "-X", "PATCH", f"repos/{OWNER}/{name}", "-f", f"homepage={r['expected_url']}"])
                print(f"  -> Enabled legacy static Pages for {name}")
            elif r.get("sub_static"):
                push_workflow_sparse(name, branch, static_workflow_yaml(name, branch, r["sub_static"]), f"ci(pages): auto-deploy {r['sub_static']} to GitHub Pages")
                if r["pages"] == "NONE":
                    run(["gh", "api", "-X", "POST", f"repos/{OWNER}/{name}/pages", "-f", "build_type=workflow", "-f", f"source[branch]={branch}", "-f", "source[path]=/"])
                else:
                    run(["gh", "api", "-X", "PUT", f"repos/{OWNER}/{name}/pages", "-f", "build_type=workflow"])
                if not r["homepage"]:
                    run(["gh", "api", "-X", "PATCH", f"repos/{OWNER}/{name}", "-f", f"homepage={r['expected_url']}"])
                print(f"  -> Auto-deployed static subfolder ({r['sub_static']}) Pages workflow for {name}")


if __name__ == "__main__":
    main()
