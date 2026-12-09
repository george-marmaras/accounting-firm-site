import os
import re

def fix_tel_links():
    root_dir = r'c:\Users\georg\Desktop\tet1\disign-x'
    
    html_files = []
    for root, dirs, files in os.walk(root_dir):
        for file in files:
            if file.endswith('.html'):
                html_files.append(os.path.join(root, file))

    for file_path in html_files:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Replace any tel link that starts with +30 or 27410 with the clean version
        # Or just replace ALL tel links since they all should point to the same number
        new_content = re.sub(r'href="tel:[^"]+"', 'href="tel:+302741087873"', content)
        
        if new_content != content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Fixed tel link in: {file_path}")

if __name__ == "__main__":
    fix_tel_links()
