import re
import requests

def extract_samples(content):
    samples = []
    # Find patterns like "Example 1:\nInput: x = 123 Output: 321"
    # Or "Example 2:\nInput: x = -123\nOutput: -321"
    example_blocks = re.findall(r"Example \d+:.*?\n```(.*?)\n```", content, re.DOTALL)
    for block in example_blocks:
        block = block.strip()
        # Look for Input: and Output:
        input_match = re.search(r"Input:\s*(.*?)\n?Output:", block, re.DOTALL | re.IGNORECASE)
        output_match = re.search(r"Output:\s*(.*)", block, re.DOTALL | re.IGNORECASE)
        if input_match and output_match:
            samples.append({
                "input": input_match.group(1).strip(),
                "output": output_match.group(1).strip()
            })
    return samples

if __name__ == "__main__":
    url = "https://raw.githubusercontent.com/doocs/leetcode/main/solution/0000-0099/0007.Reverse%20Integer/README_EN.md"
    content = requests.get(url).text
    samples = extract_samples(content)
    print(samples)
