#!/usr/bin/env python3
"""Regression tests with synthetic identities and tokens, never real secrets."""
import pathlib
import subprocess
import tempfile
import unittest

SCRIPT = pathlib.Path(__file__).with_name("privacy-check.py").resolve()

class PrivacyGuardTests(unittest.TestCase):
    def test_clean_then_block_metadata_and_secret(self):
        with tempfile.TemporaryDirectory() as directory:
            root = pathlib.Path(directory)
            def run(*args, check=True):
                return subprocess.run(args, cwd=root, check=check, capture_output=True, text=True)
            def commit(name, contents):
                (root / name).write_text(contents)
                run("git", "add", ".")
                run("git", "commit", "-qm", "synthetic test")
            run("git", "init", "-q")
            run("git", "config", "user.name", "Synthetic")
            run("git", "config", "user.email", "test" + "@" + "users.noreply.github.com")
            commit("a.txt", "safe source")
            base = run("git", "rev-parse", "HEAD").stdout.strip()
            self.assertEqual(run("python3", str(SCRIPT), "--history").returncode, 0)
            run("git", "config", "user.email", "synthetic" + "@" + "gmail.com")
            commit("b.txt", "safe content")
            result = run("python3", str(SCRIPT), "--base", base, check=False)
            self.assertEqual(result.returncode, 1)
            self.assertIn("non-noreply-metadata", result.stdout)
            self.assertNotIn("synthetic" + "@" + "gmail.com", result.stdout)
            run("git", "config", "user.email", "test" + "@" + "users.noreply.github.com")
            base = run("git", "rev-parse", "HEAD").stdout.strip()
            token = "ghp_" + "X" * 36
            commit("c.txt", token)
            result = run("python3", str(SCRIPT), "--base", base, check=False)
            self.assertEqual(result.returncode, 1)
            self.assertIn("github-token", result.stdout)
            self.assertNotIn(token, result.stdout)

if __name__ == "__main__":
    unittest.main()
