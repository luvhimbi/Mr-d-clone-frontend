
import os
import re

def find_nested_buttons(directory):
    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.endswith(('.tsx', '.jsx')):
                path = os.path.join(root, file)
                with open(path, 'r', encoding='utf-8') as f:
                    content = f.read()
                    
                    # Look for <button followed by anything that contains <Button and NOT </button>
                    matches = re.finditer(r'<button[^>]*>(?:(?!</button>).)*?<Button', content, re.DOTALL)
                    for match in matches:
                        print(f"ALARM: Button component inside button tag in {path}")
                        print(match.group(0))
                        print("-" * 20)
                    
                    # Also look for <Button followed by anything that contains <button and NOT </Button>
                    matches = re.finditer(r'<Button[^>]*>(?:(?!</Button>).)*?<button', content, re.DOTALL)
                    for match in matches:
                        print(f"ALARM: Button tag inside Button component in {path}")
                        print(match.group(0))
                        print("-" * 20)

find_nested_buttons('src')
