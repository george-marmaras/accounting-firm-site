import os
import re

def fix_team_alts_and_titles():
    root_dir = r'c:\Users\georg\Desktop\tet1\disign-x'
    
    # English replacements
    en_replacements = [
        (r'alt="Νίκος Δαμαλάς"', 'alt="Nikos Damalas"'),
        (r'alt="Διευθύνουσα Συνέταιρος"', 'alt="Managing Partner"'),
        (r'alt="Διευθύνουσα Συνεργάτης"', 'alt="Managing Partner"'),
        (r'<p>Ιδρυτής & Ανώτερος Συνέταιρος</p>', '<p>Founder & Senior Partner</p>'),
        (r'<h4>Διευθύνουσα Συνέταιρος</h4>', '<h4>Managing Partner</h4>'),
        (r'<h4>Διευθύνουσα Συνεργάτης</h4>', '<h4>Managing Partner</h4>')
    ]
    
    # Greek replacements
    gr_replacements = [
        (r'alt="Managing Partner"', 'alt="Διευθύνουσα Συνεργάτης"'),
        (r'alt="Michael Torres"', 'alt="Μάικλ Τόρες"'),
        (r'alt="Amanda Chen"', 'alt="Αμάντα Τσεν"'),
        (r'<h4>Michael Torres</h4>', '<h4>Μάικλ Τόρες</h4>'),
        (r'<h4>Amanda Chen</h4>', '<h4>Αμάντα Τσεν</h4>'),
        (r'<p>Experienced Accountant</p>', '<p>Έμπειρος Λογιστής</p>'),
        (r'<p>Senior Accountant</p>', '<p>Ανώτερος Λογιστής</p>'),
        (r'<p>Tax Specialist</p>', '<p>Ειδικός Φορολογίας</p>')
    ]

    html_files = []
    for root, dirs, files in os.walk(root_dir):
        for file in files:
            if file.endswith('.html'):
                html_files.append(os.path.join(root, file))

    for file_path in html_files:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        new_content = content
        is_greek = 'Greek' in file_path
        
        if is_greek:
            for pattern, replacement in gr_replacements:
                new_content = re.sub(pattern, replacement, new_content)
        else:
            for pattern, replacement in en_replacements:
                new_content = re.sub(pattern, replacement, new_content)
        
        if new_content != content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Fixed team alts/titles in: {file_path}")

if __name__ == "__main__":
    fix_team_alts_and_titles()
