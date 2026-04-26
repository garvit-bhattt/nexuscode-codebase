import re
import json

def parse_leetcode_description(html):
    # Find Input section
    input_match = re.search(r'<strong>Input:</strong>\s*<pre>(.*?)</pre>', html, re.DOTALL | re.IGNORECASE)
    if not input_match:
        # Try without pre
        input_match = re.search(r'<strong>Input:</strong>\s*(.*?)<strong>Output:</strong>', html, re.DOTALL | re.IGNORECASE)
    
    # Find Output section
    output_match = re.search(r'<strong>Output:</strong>\s*<pre>(.*?)</pre>', html, re.DOTALL | re.IGNORECASE)
    if not output_match:
        output_match = re.search(r'<strong>Output:</strong>\s*(.*?)<strong>Explanation:</strong>', html, re.DOTALL | re.IGNORECASE)

    if not input_match or not output_match:
        return None, None

    input_text = input_match.group(1).strip()
    output_text = output_match.group(1).strip()

    # Clean up HTML tags if any
    input_text = re.sub(r'<.*?>', '', input_text)
    output_text = re.sub(r'<.*?>', '', output_text)

    # Convert output table to JSON
    output_json = parse_table_to_json(output_text)
    
    return input_text, output_json

def parse_table_to_json(table_text):
    lines = table_text.strip().split('\n')
    cols = []
    rows = []
    is_header = True
    
    for line in lines:
        if '|' in line:
            parts = [p.strip() for p in line.split('|') if p.strip()]
            if not parts: continue
            
            if is_header:
                cols = parts
                is_header = False
            else:
                if len(parts) == len(cols):
                    row = {}
                    for i in range(len(cols)):
                        # Try to convert to number
                        val = parts[i]
                        try:
                            if '.' in val: val = float(val)
                            else: val = int(val)
                        except ValueError:
                            pass
                        row[cols[i]] = val
                    rows.append(row)
    return rows

# Test with the example
example_html = """
<p><strong class="example">Example 1:</strong></p>
<pre>
<strong>Input:</strong> 
Products table:
+-------------+----------+------------+
| product_id  | low_fats | recyclable |
+-------------+----------+------------+
| 0           | Y        | N          |
| 1           | Y        | Y          |
| 2           | N        | Y          |
| 3           | Y        | Y          |
| 4           | N        | N          |
+-------------+----------+------------+
<strong>Output:</strong> 
+-------------+
| product_id  |
+-------------+
| 1           |
| 3           |
+-------------+
<strong>Explanation:</strong> Only products 1 and 3 are both low fat and recyclable.
</pre>
"""

inp, out = parse_leetcode_description(example_html)
print("PARSED INPUT:")
print(inp)
print("\nPARSED OUTPUT (JSON):")
print(json.dumps(out, indent=2))
