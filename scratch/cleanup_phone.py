import os
import re

def cleanup_phone_numbers():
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
        
        # 1. Fix tel: links - make them exactly tel:+302741087873
        new_content = re.sub(r'href="tel:[^"]+"', 'href="tel:+302741087873"', content)
        
        # 2. Fix display numbers
        # First, match any sequence of (+30 ) repeating and then the number
        # Pattern: ((\+30\s*)+)?27410\s*87873
        
        if is_greek:
            # For Greek, we want NO +30
            new_content = re.sub(r'(\+30\s*)*27410\s*87873', '27410 87873', new_content)
        else:
            # For English, we want exactly ONE +30
            new_content = re.sub(r'(\+30\s*)*27410\s*87873', '+30 27410 87873', new_content)
        
        # Clean up any potential double spaces or weirdness
        # (Though the regex above should be clean)
            
        if new_content != content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Cleaned up phone numbers in: {file_path}")

if __name__ == "__main__":
    cleanup_phone_numbers()
