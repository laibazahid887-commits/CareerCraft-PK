import os
import shutil
import zipfile
import re

base_dir = r"D:\Museaiseotool\muse-ai-downloader"
css_path = os.path.join(base_dir, "css", "style.css")
js_path = os.path.join(base_dir, "js", "app.js")
index_path = os.path.join(base_dir, "index.html")
comp_path = os.path.join(base_dir, "tool_component.html")

with open(css_path, 'r', encoding='utf-8') as f:
    css_content = f.read()

with open(js_path, 'r', encoding='utf-8') as f:
    js_content = f.read()

# 1. Update index.html with inline CSS and JS
with open(index_path, 'r', encoding='utf-8') as f:
    index_html = f.read()

index_html = re.sub(
    r'<style>[\s\S]*?</style>',
    lambda m: f'<style>\n{css_content}\n    </style>',
    index_html,
    count=1
)

index_html = re.sub(
    r'<script>\s*document\.addEventListener[\s\S]*?</script>',
    lambda m: f'<script>\n{js_content}\n    </script>',
    index_html,
    count=1
)

with open(index_path, 'w', encoding='utf-8') as f:
    f.write(index_html)
print("Updated index.html with latest inline styles and scripts.")

# 2. Update tool_component.html
with open(comp_path, 'r', encoding='utf-8') as f:
    comp_html = f.read()

comp_html = re.sub(
    r'<style>[\s\S]*?</style>',
    lambda m: f'<style>\n{css_content}\n</style>',
    comp_html,
    count=1
)

comp_html = re.sub(
    r'<script>\s*document\.addEventListener[\s\S]*?</script>',
    lambda m: f'<script>\n{js_content}\n</script>',
    comp_html,
    count=1
)

with open(comp_path, 'w', encoding='utf-8') as f:
    f.write(comp_html)
print("Updated tool_component.html with latest inline styles and scripts.")

# 3. Synchronize across all directories
target_dirs = [
    r"c:\Users\ACS\OneDrive\Desktop\CareerCraft PK\muse-ai-downloader",
    r"D:\New folder\muse ai downloader"
]

files_to_sync = [
    "index.html",
    "tool_component.html",
    "server.py",
    "start_server.bat",
    "download.php",
    "api.php",
    "README.md",
    "README_DEVELOPER_INTEGRATION.md",
    "README_FIRST.txt",
    os.path.join("js", "app.js"),
    os.path.join("css", "style.css")
]

for t_dir in target_dirs:
    os.makedirs(os.path.join(t_dir, "js"), exist_ok=True)
    os.makedirs(os.path.join(t_dir, "css"), exist_ok=True)
    
    # Remove old videos/images folders if they exist
    shutil.rmtree(os.path.join(t_dir, "videos"), ignore_errors=True)
    shutil.rmtree(os.path.join(t_dir, "images"), ignore_errors=True)
    
    for rel in files_to_sync:
        src = os.path.join(base_dir, rel)
        dst = os.path.join(t_dir, rel)
        if os.path.exists(src):
            shutil.copy2(src, dst)
    print(f"Synchronized all files to: {t_dir}")

# 4. Generate clean ZIP archives
zip_targets = [
    r"D:\Museaiseotool\muse-ai-downloader.zip",
    r"c:\Users\ACS\OneDrive\Desktop\CareerCraft PK\muse-ai-downloader.zip"
]

for z_path in zip_targets:
    if os.path.exists(z_path):
        os.remove(z_path)
    
    with zipfile.ZipFile(z_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for rel in files_to_sync:
            src = os.path.join(base_dir, rel)
            if os.path.exists(src):
                arcname = os.path.join("muse-ai-downloader", rel)
                zipf.write(src, arcname)
    
    size_kb = os.path.getsize(z_path) / 1024
    print(f"Created ultra-clean zip archive: {z_path} ({size_kb:.1f} KB)")
