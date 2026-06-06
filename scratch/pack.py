import os
import tarfile

src_dir = "OnlineJudge/data/test_case"
tar_path = "scratch/test_cases.tar"

print(f"Packing {src_dir} into {tar_path}...")
count = 0
try:
    with tarfile.open(tar_path, "w") as tar:
        for root, dirs, files in os.walk(src_dir):
            for file in files:
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, src_dir)
                try:
                    tar.add(file_path, arcname=arcname)
                    count += 1
                    if count % 1000 == 0:
                        print(f"Packed {count} files...")
                except Exception as e:
                    print(f"Error packing {file_path}: {e}")
except Exception as e:
    print(f"Archive error: {e}")

print(f"Done! Packed {count} files total.")
