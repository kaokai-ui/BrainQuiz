"""把 data/questions.js 的題庫寫進 LINE 專案的 gas-daily-quiz.gs（取代檔案尾端的內嵌題庫）。

用法：py -3.13 scripts/sync_line_gas.py [gas-daily-quiz.gs 路徑]
預設路徑是與 BrainQuiz 同層的 Line\\gas-daily-quiz.gs。
改完後要把整份 .gs 重新貼到 script.google.com 的 quiz 指令碼，GAS 不會自己同步。
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
QUESTIONS_JS = ROOT / "data" / "questions.js"
DEFAULT_GAS = ROOT.parent / "Line" / "gas-daily-quiz.gs"
MARKER = "// ===== 以下為題庫資料"


def main() -> None:
    gas_path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_GAS
    raw = QUESTIONS_JS.read_text(encoding="utf-8").strip()
    payload = re.sub(r"^\s*window\.BRAIN_QUIZ_DATA\s*=\s*", "", raw)
    data = json.loads(re.sub(r";\s*$", "", payload))

    gas = gas_path.read_text(encoding="utf-8", newline="")  # 保留原本的換行字元
    cut = gas.find(MARKER)
    if cut < 0:
        raise SystemExit(f"找不到題庫標記「{MARKER}」：{gas_path}")

    body = (
        f"{MARKER}（由 BrainQuiz\\data\\questions.js 經 scripts\\sync_line_gas.py 生成，請勿手動編輯） =====\n"
        "var BRAIN_QUIZ_DATA = "
        + json.dumps(data, ensure_ascii=False, indent=2)
        + ";\n"
    )
    gas_path.write_text(gas[:cut] + body, encoding="utf-8", newline="")
    print(f"已更新 {gas_path}：" + "、".join(f"{k} {len(v)} 題" for k, v in data.items()))


if __name__ == "__main__":
    main()
