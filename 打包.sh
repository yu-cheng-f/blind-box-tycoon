#!/bin/bash
# 课程交付打包：bash 打包.sh 班级 学号 姓名
# 例：bash 打包.sh 数科242 2024210222049 方辰瑜
# 规则（按《移动项目开发》期末考核要求）：
#   压缩包 = 仓库链接之外的存档，命名「班级-学号-姓名.zip」
#   只含源码与必要配置，不含依赖目录（node_modules / venv / __pycache__ / .DS_Store 等）
#   不含开发过程提示文件（README 版本流水账、导入指南、PORT 移植手册）与调试截图
cd /workspace || exit 1
CLASS="${1:-数科242}"
SID="${2:-2024210222049}"
NAME="${3:-方辰瑜}"
ZIP="${CLASS}-${SID}-${NAME}.zip"

rm -f "$ZIP"

# 前端、后端都按明确路径入包，不整目录拖，避免把提示文件和依赖带进来
# test/ 测试脚本保留（过程性加分），答辩材料/开发文档单独交，不进源码包
zip -q -r "$ZIP" \
  "wx-minigame/game.js" \
  "wx-minigame/game.json" \
  "wx-minigame/project.config.json" \
  "wx-minigame/src" \
  "wx-minigame/open-data" \
  "wx-minigame/pkg-img" \
  "wx-minigame/test" \
  "wx-minigame/tools" \
  "backend/server.py" \
  "backend/requirements.txt" \
  "backend/Dockerfile" \
  "backend/docker-compose.yml" \
  "backend/test_api.py" \
  "backend/test_boundary.py" \
  -x "*/node_modules/*" "*/venv/*" "*/.venv/*" "*/__pycache__/*" \
     "*/.pytest_cache/*" "*.pyc" "*.db" "*.DS_Store" "*/data/*"

echo "已生成: /workspace/$ZIP"
echo "大小: $(du -h "$ZIP" | cut -f1)"
echo "文件数: $(unzip -Z1 "$ZIP" | grep -v '/$' | wc -l)"
