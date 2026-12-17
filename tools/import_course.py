"""从钉钉导出的课程表生成静态数据。依赖 openpyxl、pypinyin。"""
import argparse
import json
import re
from pathlib import Path

import openpyxl
from pypinyin import lazy_pinyin, Style

NEUTRAL_TONES = {
    "爸爸": "bà ba", "妈妈": "mā ma", "姐姐": "jiě jie", "妹妹": "mèi mei",
    "哥哥": "gē ge", "弟弟": "dì di", "朋友": "péng you", "什么": "shén me",
    "名字": "míng zi", "哪个": "nǎ ge", "哪里": "nǎ li", "哪儿": "nǎr",
    "桌子": "zhuō zi", "椅子": "yǐ zi", "孩子": "hái zi", "帽子": "mào zi",
    "猴子": "hóu zi", "兔子": "tù zi", "鼻子": "bí zi", "嘴巴": "zuǐ ba",
    "耳朵": "ěr duo", "眼睛": "yǎn jing", "尾巴": "wěi ba", "衣服": "yī fu",
    "喜欢": "xǐ huan", "苹果": "píng guǒ", "什么": "shén me", "个子": "gè zi",
}


def pronunciation(word):
    return NEUTRAL_TONES.get(word, " ".join(lazy_pinyin(word, style=Style.TONE)))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    args = parser.parse_args()
    book = openpyxl.load_workbook(args.source, data_only=True)
    lessons, theme = [], ""
    for row in book["大纲-级别1"].values:
        number, unit, _, kind, title, words, point, reading, strokes, writing = row
        if not isinstance(number, int):
            continue
        if unit:
            theme = unit.split("\n")[-1].strip()
        vocab = [w.strip().lstrip("*") for w in re.split(r"[、，,\n]", words or "") if w.strip()]
        lessons.append(dict(number=number, unit=theme, type=kind, title=title.strip("《》"),
                            vocabulary=vocab, pinyin=[pronunciation(w) for w in vocab],
                            knowledge=point, reading=reading, strokes=strokes, writing=writing,
                            sourceVocabulary=words))
    if len(lessons) != 64 or [x["number"] for x in lessons] != list(range(1, 65)):
        raise ValueError("一级课程应为连续的 64 课")
    for row in list(book["H5教材"].values)[2:]:
        number, course_id, title, url = row
        if isinstance(number, int) and 1 <= number <= len(lessons):
            lessons[number - 1]["h5"] = {"id": course_id, "title": title, "url": url}
    questions, matches = [], []
    for row in book["课前测及教材匹配"].values:
        label, value, _, vocab_label, vocab_value, age_label, age, level, book_id, book_name = row[:10]
        if isinstance(label, str) and re.fullmatch(r"问题[1-4]", label):
            questions.append({"id": label, "title": value, "options": []})
        elif isinstance(label, str) and re.fullmatch("[a-z]", label) and questions:
            questions[-1]["options"].append(value)
        if level == "Level 1" and book_id:
            matches.append({"age": age, "level": level, "bookId": book_id, "bookName": book_name})
    data = {"lessons": lessons, "placementQuestions": questions, "placementExamples": matches}
    target = Path(__file__).resolve().parents[1] / "level-one-data.js"
    target.write_text("/* 由课程表生成；请使用 tools/import_course.py 更新。 */\nconst levelOneData = " +
                      json.dumps(data, ensure_ascii=False, indent=2) + ";\n", encoding="utf8")


if __name__ == "__main__":
    main()
