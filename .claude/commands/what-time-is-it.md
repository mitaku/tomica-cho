---
description: Get the current time
allowed-tools: Bash
---

# Get Current Time

```bash
date "+%Y-%m-%d %H:%M:%S"
```

## その他の便利な日時表示

```bash
# UTC時刻
date -u "+%Y-%m-%d %H:%M:%S UTC"

# ISO 8601形式
date --iso-8601=seconds

# Unixタイムスタンプ
date +%s

# 日付のみ
date "+%Y-%m-%d"

# 時刻のみ
date "+%H:%M:%S"

# 曜日付き
date "+%Y-%m-%d (%a) %H:%M:%S"
```
