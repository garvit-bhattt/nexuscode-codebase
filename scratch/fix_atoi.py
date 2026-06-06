import os
import hashlib
import json

TARGET_DIR = "/Users/anantvardhanpandey/Desktop/codebase-judge-system-v1/OnlineJudge/data/test_case/55f18130e06fa5d57d5c89a76868451d"

test_cases_data = {
    "1": {"input": 's = "42"\n', "output": '42\n'},
    "2": {"input": 's = " -042"\n', "output": '-42\n'},
    "3": {"input": 's = "1337c0d3"\n', "output": '1337\n'},
    "4": {"input": 's = "0-1"\n', "output": '0\n'},
    "5": {"input": 's = "words and 987"\n', "output": '0\n'}
}

def main():
    if not os.path.exists(TARGET_DIR):
        print(f"Directory not found: {TARGET_DIR}")
        return

    info_data = {
        "spj": False,
        "test_cases": {}
    }

    for tc_id, data in test_cases_data.items():
        in_content = data["input"]
        out_content = data["output"]

        in_file = f"{tc_id}.in"
        out_file = f"{tc_id}.out"

        in_path = os.path.join(TARGET_DIR, in_file)
        out_path = os.path.join(TARGET_DIR, out_file)

        # Write input file
        with open(in_path, "w", encoding="utf-8") as f:
            f.write(in_content)

        # Write output file
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(out_content)

        # Calculate md5 of output stripped
        stripped_out = out_content.encode("utf-8").rstrip()
        out_md5 = hashlib.md5(stripped_out).hexdigest()

        info_data["test_cases"][tc_id] = {
            "stripped_output_md5": out_md5,
            "input_size": len(in_content.encode("utf-8")),
            "output_size": len(out_content.encode("utf-8")),
            "input_name": in_file,
            "output_name": out_file
        }
        print(f"Generated case {tc_id}: input_size={len(in_content)}, output_size={len(out_content)}, md5={out_md5}")

    # Write info file
    info_path = os.path.join(TARGET_DIR, "info")
    with open(info_path, "w", encoding="utf-8") as f:
        json.dump(info_data, f)
    
    print("info file updated successfully.")

if __name__ == "__main__":
    main()
