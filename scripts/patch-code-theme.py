"""让 Expressive Code 的代码块跟随站点主题（<html data-theme="light|dark">）。

EC 生成的双主题 CSS 只在 `prefers-color-scheme` 媒体查询里切深色，
而本站的主题开关写的是 `<html data-theme>`，两者对不上：
  · 系统浅色 + 站点切深色 → 代码块仍是浅色
  · 系统深色 + 站点切浅色 → 代码块仍是深色

做法：构建后把 EC 的深/浅两套变量与 token 取色规则，按本站的
`[data-theme]` 选择器追加到同一个 ec.*.css 末尾，优先级更高。
"""

import glob
import re
import sys


def brace_block(text, start):
    """从 start（'{' 之后）起找配对的花括号，返回 (内容, 结束位置)。"""
    depth, i = 1, start
    while i < len(text):
        if text[i] == "{":
            depth += 1
        elif text[i] == "}":
            depth -= 1
            if depth == 0:
                return text[start:i], i
        i += 1
    return text[start:], len(text)


def rule_before(text, decl_index):
    """decl_index 落在某条声明中间：往前找到它所属的规则体与选择器。"""
    open_i = text.rfind("{", 0, decl_index)
    if open_i < 0:
        return None, None
    sel_start = max(text.rfind("}", 0, open_i), text.rfind(";", 0, open_i)) + 1
    return text[sel_start:open_i].strip(), brace_block(text, open_i + 1)[0]


def main(dist):
    files = glob.glob(f"{dist}/_astro/ec.*.css")
    if not files:
        print("patch-code-theme: 未找到 ec.*.css，跳过")
        return
    for path in files:
        css = open(path, encoding="utf-8").read()
        if "--site-theme-patched" in css:
            continue

        # ① 深色块（媒体查询内）
        m = re.search(r"@media \(prefers-color-scheme: dark\)\{", css)
        dark_vars = dark_tokens = None
        if m:
            block = brace_block(css, m.end())[0]
            mv = re.search(r":root:not\(\[data-theme='github-light'\]\)\{([^{}]*)\}", block)
            if mv:
                dark_vars = mv.group(1)
            mt = re.search(r"\.ec-line :where\(span\[style\^='--'\][^{]*\)\{([^{}]*)\}", block)
            if mt:
                dark_tokens = mt.group(1)

        # ② 浅色块（媒体查询外的默认变量规则，含 --ec-codeBg:#fff）
        light_vars = light_tokens = None
        probe = css.find("--ec-codeBg:#fff")
        if probe >= 0:
            _, light_vars = rule_before(css, probe)
        probe = css.find("var(--0, inherit)")
        if probe >= 0:
            _, light_tokens = rule_before(css, probe)

        if not (dark_vars and light_vars):
            print("patch-code-theme: 结构未识别，跳过", path)
            continue

        token_sel = ".expressive-code .ec-line :where(span[style^='--']:not([class]))"
        out = ["\n/* --site-theme-patched: 让代码块跟随 html[data-theme] */"]
        out.append(f':root[data-theme="dark"]{{{dark_vars}}}')
        if dark_tokens:
            out.append(f':root[data-theme="dark"] {token_sel}{{{dark_tokens}}}')
        out.append(f':root[data-theme="light"]{{{light_vars}}}')
        if light_tokens:
            out.append(f':root[data-theme="light"] {token_sel}{{{light_tokens}}}')
        open(path, "a", encoding="utf-8").write("\n".join(out) + "\n")
        print("patch-code-theme: 已写入", path)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "dist")
