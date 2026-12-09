import os, re, sys

def get_preload_tag(src):
    return f'<link rel="preload" as="image" href="{src}">'

def process_file(path):
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    # Find <head> tag
    head_match = re.search(r'<head[^>]*>', content, re.IGNORECASE)
    if not head_match:
        return False
    head_end = head_match.end()
    # Determine which src to preload
    if os.path.basename(path).lower() == 'index.html' or os.path.basename(path).lower() == 'index.html' and 'Greek' in path:
        # hero image
        img_match = re.search(r'<img[^>]*class=["\'][^"\']*hero[-_]bg[-_]image[^"\']*["\'][^>]*src=["\']([^"\']+)["\']', content, re.IGNORECASE)
    else:
        # page header bg image
        img_match = re.search(r'<img[^>]*class=["\'][^"\']*page[-_]header[-_]bg[-_]image[^"\']*["\'][^>]*src=["\']([^"\']+)["\']', content, re.IGNORECASE)
    if not img_match:
        return False
    src = img_match.group(1)
    preload_tag = get_preload_tag(src)
    # Insert after <head> tag (or after existing <title> if present)
    title_match = re.search(r'<title[^>]*>.*?</title>', content, re.IGNORECASE|re.DOTALL)
    insert_pos = head_end
    if title_match:
        insert_pos = title_match.end()
    # Avoid duplicate preload tags
    if preload_tag in content:
        return False
    new_content = content[:insert_pos] + '\n    ' + preload_tag + content[insert_pos:]
    with open(path, 'w', encoding='utf-8') as f:
        f.write(new_content)
    print(f'Added preload to {path}')
    return True

def main():
    root = os.path.abspath('.')
    for dirpath, _, filenames in os.walk(root):
        for fname in filenames:
            if fname.lower().endswith('.html'):
                full = os.path.join(dirpath, fname)
                try:
                    process_file(full)
                except Exception as e:
                    print(f'Error processing {full}: {e}', file=sys.stderr)

if __name__ == '__main__':
    main()
