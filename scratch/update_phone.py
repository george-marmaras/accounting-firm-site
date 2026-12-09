import os
import re

def update_phone_numbers():
    root_dir = r'c:\Users\georg\Desktop\tet1\disign-x'
    
    html_files = []
    for root, dirs, files in os.walk(root_dir):
        for file in files:
            if file.endswith('.html'):
                html_files.append(os.path.join(root, file))

    for file_path in html_files:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        is_greek = 'Greek' in file_path
        
        # 1. Fix tel: links (remove all spaces and special chars, use global international format)
        # First, find all tel: links
        new_content = re.sub(r'href="tel:[^"]+"', 'href="tel:+302741087873"', content)
        
        # 2. Fix display numbers
        # Regex to match various formats of the old/placeholder numbers
        placeholders = [
            r'210\s*123\s*4567',
            r'\(555\)\s*123-4567',
            r'\+30\s*210\s*123\s*4567',
            r'27410\s*87873',
            r'\+30\s*27410\s*87873'
        ]
        
        target_display = "27410 87873" if is_greek else "+30 27410 87873"
        
        for p in placeholders:
            new_content = re.sub(p, target_display, new_content)
            
        if new_content != content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Updated phone numbers in: {file_path}")

if __name__ == "__main__":
    update_phone_numbers()
