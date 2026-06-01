import re
from functools import lru_cache


TEMPLATE_BASE = """//PREPEND BEGIN
{}
//PREPEND END

//TEMPLATE BEGIN
{}
//TEMPLATE END

//APPEND BEGIN
{}
//APPEND END"""


@lru_cache(maxsize=100)
def parse_problem_template(template_str):
    # Support both // (C++) and # (Python) markers
    prepend = re.findall(r"(?://|#)PREPEND BEGIN\r?\n([\s\S]+?)(?://|#)PREPEND END", template_str)
    template = re.findall(r"(?://|#)TEMPLATE BEGIN\r?\n([\s\S]+?)(?://|#)TEMPLATE END", template_str)
    append = re.findall(r"(?://|#)APPEND BEGIN\r?\n([\s\S]+?)(?://|#)APPEND END", template_str)
    return {"prepend": prepend[0] if prepend else "",
            "template": template[0] if template else "",
            "append": append[0] if append else ""}


def build_problem_template(prepend, template, append, marker="//"):
    base = """{m}PREPEND BEGIN
{p}
{m}PREPEND END

{m}TEMPLATE BEGIN
{t}
{m}TEMPLATE END

{m}APPEND BEGIN
{a}
{m}APPEND END"""
    return base.format(m=marker, p=prepend, t=template, a=append)
