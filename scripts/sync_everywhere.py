#!/usr/bin/env python3
"""Parallel orchestrator syncing Portfolio data, AI model, GitHub Pages, and Profile README."""

from concurrent.futures import ThreadPoolExecutor
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS = ROOT / "scripts"
PY = sys.executable


def run_step(label: str, cmd: list[str]) -> tuple[str, int, str]:
    r = subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True, encoding="utf-8", errors="replace")
    msg = (r.stdout.strip() or r.stderr.strip()).splitlines()[-1:] or [""]
    return label, r.returncode, msg[0]


def main() -> None:
    print("Running parallel GitHub & Portfolio sync...")
    tasks = [
        ("build_ai_model", [PY, "-u", str(SCRIPTS / "build_ai_model.py")]),
        ("sync_portfolio", [PY, "-u", str(SCRIPTS / "sync_portfolio.py")]),
        ("pages_automate", [PY, "-u", str(SCRIPTS / "automate_github_pages.py"), "--apply"]),
        ("trigger_profile_ci", ["gh", "workflow", "run", "update-profile.yml", "--repo", "ranveeramilkanthwar-cyber/ranveeramilkanthwar-cyber"]),
    ]
    with ThreadPoolExecutor(max_workers=4) as ex:
        for label, rc, tail in ex.map(lambda item: run_step(*item), tasks):
            print(f"  [{label}] rc={rc} -> {tail}")


if __name__ == "__main__":
    main()
