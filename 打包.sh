#!/bin/bash
# 课程交付打包：bash 打包.sh 班级 学号 姓名
# 例：bash 打包.sh 计科231 20231234 张三
cd /workspace || exit 1
CLASS="${1:-班级}"
SID="${2:-学号}"
NAME="${3:-姓名}"
ZIP="${CLASS}-${SID}-${NAME}.zip"

rm -f "$ZIP"
zip -q -r "$ZIP" \
  "箱中有宝_demo.html" \
  "箱中有宝_测试版.html" \
  "README.md" \
  "仓库拍卖盲盒模拟经营游戏_PRD_v1.6.md" \
  "AI可执行Demo规格_写法指南.md" \
  "MVP功能清单.md" \
  "开发文档_箱中有宝.docx" \
  "开发文档_箱中有宝.md" \
  "过程性材料_四张表.md" \
  "wx-minigame" \
  "backend" \
  "答辩备份_截图" \
  -x "wx-minigame/assets-src/*" "wx-minigame/node_modules/*" "*/__pycache__/*" "*.pyc" "backend/data/*.db"

echo "已生成: /workspace/$ZIP"
echo "大小: $(du -h "$ZIP" | cut -f1)"
unzip -l "$ZIP" | tail -2
