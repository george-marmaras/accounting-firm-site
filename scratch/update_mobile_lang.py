import os
import re

def update_lang_switcher(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    def replace_in_mobile_menu(match):
        block = match.group(0)
        # Add EN to English flag
        block = re.sub(
            r'(<img[^>]*src="[^"]*en-flag\.png"[^>]*>)(?!\s*EN)',
            r'\1 EN',
            block
        )
        # Add EL to Greek flag
        block = re.sub(
            r'(<img[^>]*src="[^"]*gr-flag\.png"[^>]*>)(?!\s*EL)',
            r'\1 EL',
            block
        )
        return block

    # Only target the mobile-lang-options div
    content = re.sub(
        r'<div class="mobile-lang-options">.*?</div>',
        replace_in_mobile_menu,
        content,
        flags=re.DOTALL
    )

    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)

html_files = []
for root, dirs, files in os.walk('.'):
    for file in files:
        if file.endswith('.html'):
            html_files.append(os.path.join(root, file))

for file in html_files:
    print(f"Updating {file}...")
    update_lang_switcher(file)

print("Done!")
