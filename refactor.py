import re

with open('frontend/src/App.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Remove old SEED and CSS
content = re.sub(r'const CSS = `[\s\S]*?`;', '', content)
content = re.sub(r'// ─── Seed data ───+[\s\S]*?const SEED = \{[\s\S]*?\};\n', '', content)
content = re.sub(r'// ─── CSS ───+\n', '', content)
content = re.sub(r'// ─── Utility helpers ───+[\s\S]*?const daysLeft = [^\n]+\n[^\n]+\n[^\n]+\n};\n', '', content)

# Remove the inline <style>{CSS}</style> from App return
content = content.replace('<style>{CSS}</style>', '')

# Update App.jsx imports
imports = """import { useState, useEffect, useRef, useCallback } from "react";
import "./styles/index.css";
import { uid, now, fmt, isOverdue, daysLeft } from "./utils/helpers";
import { SEED } from "./utils/data";
"""

# We also need to replace the original react import
content = re.sub(r'import \{ useState.*from "react";', imports, content)

with open('frontend/src/App.jsx', 'w', encoding='utf-8') as f:
    f.write(content)
