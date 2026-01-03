import os
import subprocess
import shutil

import sys

# Redirect stdout/stderr to file
sys.stdout = open("git_debug_log.txt", "w", encoding="utf-8")
sys.stderr = sys.stdout

print("=== START DEBUG ===")

# 1. Look for nested .git folders
print("\n--- Scanning for nested .git ---")
found_nested = False
for root, dirs, files in os.walk("."):
    if ".git" in dirs and root != ".":
        print(f"Found nested .git in: {root}")
        git_path = os.path.join(root, ".git")
        print(f"Removing {git_path}...")
        try:
            # Handle hidden/read-only files on Windows
            def on_rm_error(func, path, exc_info):
                os.chmod(path, 0o777)
                func(path)
            shutil.rmtree(git_path, onerror=on_rm_error)
            print("Removed.")
            found_nested = True
        except Exception as e:
            print(f"Failed to remove: {e}")

# 2. Check git status
print("\n--- Git Status Before Add ---")
try:
    print(subprocess.check_output("git status", shell=True).decode())
except Exception as e:
    print(e)
    
# 3. Add and Commit
print("\n--- Re-adding files ---")
os.system("git add .")
os.system('git commit -m "Add project files"')
    
print("\n--- Git Status After Add ---")
try:
    print(subprocess.check_output("git status", shell=True).decode())
except Exception as e:
    print(e)

print("=== END DEBUG ===")
