
import os
import re

def find_nested_buttons(directory):
    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.endswith(('.tsx', '.jsx', '.html')):
                path = os.path.join(root, file)
                with open(path, 'r', encoding='utf-8') as f:
                    content = f.read()
                    
                    # This regex tries to find nested tags
                    # It looks for <button ...> followed by anything that contains <button ...> and then </button>
                    # It's still not perfect but better.
                    matches = re.finditer(r'<button[^>]*>(?:(?!</button>).)*?<button[^>]*>', content, re.DOTALL)
                    for match in matches:
                        print(f"ALARM: Nested button found in {path}")
                        print(match.group(0))
                        print("-" * 20)

find_nested_buttons('src')
