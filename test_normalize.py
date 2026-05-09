import json
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class UniversalNormalizer:
    @staticmethod
    def normalize(obj, sort_lists=True):
        from decimal import Decimal
        if isinstance(obj, (float, Decimal)):
            return round(float(obj), 6)
        if isinstance(obj, list):
            contains_none = any(x is None for x in obj)
            normalized_list = [UniversalNormalizer.normalize(x, sort_lists=sort_lists) for x in obj]
            if contains_none or not sort_lists:
                return normalized_list
            try:
                return sorted(normalized_list, key=lambda x: str(x))
            except:
                return normalized_list
        if isinstance(obj, dict):
            normalized_dict = {}
            for k, v in obj.items():
                key_str = str(k).lower()
                clean_key = key_str.split('.')[-1]
                normalized_dict[clean_key] = UniversalNormalizer.normalize(v, sort_lists=sort_lists)
            return {k: normalized_dict[k] for k in sorted(normalized_dict)}
        if isinstance(obj, str):
            val = obj.strip().lower()
            try:
                if val.replace('.','',1).replace('-','',1).isdigit():
                    return round(float(val), 6)
            except:
                pass
            return val
        return obj

    @staticmethod
    def compare(user_out, ans_out):
        if not user_out or not ans_out:
            return user_out == ans_out
        try:
            user_clean = user_out.strip().replace('\xa0', ' ')
            ans_clean = ans_out.strip().replace('\xa0', ' ')
            user_obj = json.loads(user_clean)
            ans_obj = json.loads(ans_clean)
            u_ord = UniversalNormalizer.normalize(user_obj, sort_lists=False)
            a_ord = UniversalNormalizer.normalize(ans_obj, sort_lists=False)
            if u_ord == a_ord:
                return True
            u_unord = UniversalNormalizer.normalize(user_obj, sort_lists=True)
            a_unord = UniversalNormalizer.normalize(ans_obj, sort_lists=True)
            if u_unord == a_unord:
                return True
            if isinstance(u_unord, list) and isinstance(a_unord, list) and \
               len(u_unord) == len(a_unord) and len(u_unord) > 0 and \
               isinstance(u_unord[0], dict) and isinstance(a_unord[0], dict):
                u_vals = [tuple(d[k] for k in sorted(d)) for d in u_unord]
                a_vals = [tuple(d[k] for k in sorted(d)) for d in a_unord]
                if sorted(u_vals, key=lambda x: str(x)) == sorted(a_vals, key=lambda x: str(x)):
                    return True
            return False
        except Exception as e:
            u = "".join(user_out.split()).lower()
            a = "".join(ans_out.split()).lower()
            return u == a or u in a or a in u

# Test cases
print(f"Test 1 (True vs true): {UniversalNormalizer.compare('True', 'true')}")
print(f"Test 2 (True\\n vs true): {UniversalNormalizer.compare('True\\n', 'true')}")
print(f"Test 3 (False vs false): {UniversalNormalizer.compare('False', 'false')}")
print(f"Test 4 (JSON true vs true): {UniversalNormalizer.compare('true', 'true')}")
