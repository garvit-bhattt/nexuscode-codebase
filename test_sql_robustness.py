 
import json

class UniversalNormalizer:
    @staticmethod
    def normalize(obj):
        if isinstance(obj, float):
            return round(obj, 6)
        if isinstance(obj, list):
            normalized_list = [UniversalNormalizer.normalize(x) for x in obj]
            try:
                return sorted(normalized_list, key=lambda x: str(x))
            except:
                return normalized_list
        if isinstance(obj, dict):
            normalized_dict = {}
            for k, v in obj.items():
                key_str = str(k).lower()
                clean_key = key_str.split('.')[-1]
                normalized_dict[clean_key] = UniversalNormalizer.normalize(v)
            return {k: normalized_dict[k] for k in sorted(normalized_dict)}
        if isinstance(obj, str):
            return obj.strip().lower()
        return obj

    @staticmethod
    def compare(user_out, ans_out):
        try:
            u_norm = UniversalNormalizer.normalize(json.loads(user_out))
            a_norm = UniversalNormalizer.normalize(json.loads(ans_out))
            return u_norm == a_norm
        except:
            return False

# Test Case 1: Case Insensitivity
expected_1 = '[{"firstName": "Allen", "lastName": "Wang"}]'
actual_1   = '[{"firstname": "allen", "lastname": "wang"}]'
res_1 = UniversalNormalizer.compare(actual_1, expected_1)
print(f"Test 1: Case Insensitivity -> {'✅ PASSED' if res_1 else '❌ FAILED'}")

# Test Case 2: Table Prefix Stripping
expected_2 = '[{"firstName": "Allen"}]'
actual_2   = '[{"Person.firstName": "Allen"}]'
res_2 = UniversalNormalizer.compare(actual_2, expected_2)
print(f"Test 2: Prefix Stripping -> {'✅ PASSED' if res_2 else '❌ FAILED'}")

if res_1 and res_2:
    print("\n✨ GLOBAL SQL HARDENING IS SUCCESSFUL! ✨")
else:
    print("\n❌ SOMETHING IS STILL WRONG.")
