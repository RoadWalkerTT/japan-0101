#!/usr/bin/env python3
"""Redacted public-repository privacy guard. Only reads Git objects."""
import argparse
import collections
import re
import subprocess
import sys

MAX_BLOB_BYTES = 16 * 1024 * 1024
NOREPLY = re.compile(rb"(?:[0-9]+\+)?[A-Za-z0-9_.\[\]-]+@users\.noreply\.github\.com|noreply@github\.com", re.I)
IDENTITY = re.compile(rb"^(author|committer) .* <([^<>\r\n]+)> [0-9]+ [+-][0-9]{4}$")
HASH = re.compile(r"[0-9a-f]{40,64}")
PATTERNS = {
    "consumer-email": rb"(?i)[\w.+-]+@(?:gmail\.com|yahoo\.[a-z.]+|hotmail\.com|outlook\.com|icloud\.com|me\.com|live\.com|qq\.com|proton(?:mail)?\.com|163\.com|126\.com|aol\.com)\b",
    "local-home": rb"(?i)(?:file://)?(?:/Users/|/home/|[A-Z]:[\\/]+Users[\\/]+)[A-Za-z0-9_.-]+",
    "private-key": rb"-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----",
    "github-token": rb"\b(?:gh[pousr]_[A-Za-z0-9_]{30,}|github_pat_[A-Za-z0-9_]{50,})\b",
    "aws-access-key": rb"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b",
    "google-api-key": rb"\bAIza[0-9A-Za-z_-]{35}\b",
    "openai-key": rb"(?<![\w-])sk-(?:proj-|svcacct-)?[a-zA-Z0-9_-]{30,}",
    "slack-token": rb"\bxox[baprs]-[0-9A-Za-z-]{15,}",
    "stripe-live-key": rb"\b(?:sk|rk)_live_[A-Za-z0-9]{15,}",
    "jwt": rb"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{16,}\b",
    "credential-url": rb"(?i)(?:https?|postgres(?:ql)?|mongodb(?:\+srv)?|mysql|redis)://[^\s/:@]+:[^\s/@]{4,}@",
    "service-account-key": rb'(?i)"type"\s*:\s*"service_account"',
}
RULES = {key: re.compile(value) for key, value in PATTERNS.items()}

def git(*args):
    return subprocess.check_output(["git", *args], stderr=subprocess.DEVNULL)

def scan_bytes(data, counts):
    for category, pattern in RULES.items():
        if pattern.search(data):
            # No paths, values or commit IDs in logs.
            counts[category] += 1

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="")
    parser.add_argument("--history", action="store_true")
    args = parser.parse_args()
    try:
        if args.history:
            commits = git("rev-list", "--all").splitlines()
        elif args.base and HASH.fullmatch(args.base) and set(args.base) != {"0"}:
            try:
                git("cat-file", "-e", args.base + "^{commit}")
                commits = git("rev-list", args.base + "..HEAD").splitlines()
            except subprocess.CalledProcessError:
                # Force pushes/first builds: fail closed by checking reachable HEAD.
                commits = git("rev-list", "HEAD").splitlines()
        else:
            commits = git("rev-list", "HEAD").splitlines()
        counts = collections.Counter()
        blobs = set()
        for raw_commit in commits:
            commit = raw_commit.decode("ascii")
            raw = git("cat-file", "commit", commit)
            header, separator, message = raw.partition(b"\n\n")
            if not separator:
                raise ValueError("malformed commit")
            identities = [line for line in header.splitlines() if line.startswith((b"author ", b"committer "))]
            if len(identities) != 2:
                counts["malformed-identity"] += 1
            for line in identities:
                match = IDENTITY.fullmatch(line)
                if not match or not NOREPLY.fullmatch(match.group(2)):
                    counts["non-noreply-metadata"] += 1
            scan_bytes(message, counts)
            for record in git("ls-tree", "-r", "-z", commit).split(b"\0"):
                if not record:
                    continue
                metadata, path = record.split(b"\t", 1)
                _, kind, oid = metadata.split(b" ", 2)
                scan_bytes(path, counts)
                if kind == b"blob":
                    blobs.add(oid.decode("ascii"))
        for oid in blobs:
            if int(git("cat-file", "-s", oid)) > MAX_BLOB_BYTES:
                counts["oversize-manual-review-required"] += 1
                continue
            scan_bytes(git("cat-file", "blob", oid), counts)
        print(f"Privacy guard: {len(commits)} commits, {len(blobs)} unique blobs.")
        if counts:
            for category, count in sorted(counts.items()):
                print(f"  {category}: {count}")
            return 1
        print("PASS (checked patterns only; not certification of all secrets).")
        return 0
    except (subprocess.CalledProcessError, OSError, ValueError, UnicodeError):
        print("Privacy guard failed to complete; no success claimed.")
        return 2

if __name__ == "__main__":
    sys.exit(main())
