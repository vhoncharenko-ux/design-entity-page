"""Speed guard for the prototype's CSS (24.12).

A `:has()` that is not the last part of a selector makes the browser restyle everything inside the element it sits on
whenever anything inside that element changes. Two shapes made the prototype lag twice (18.12 and 24.12):

  BIG   `:has()` on a page-size container (html, body, .tb-root, #epPage, #egDrawer, #egTable, .eg-tbl, .eg-screen) that is
        followed by more selector:  .tb-root:has(.x) .y{...}  -> after any change the whole page is restyled
  ANY   a selector that goes on after `:has()` and ends in "any element" (`*`, `>*`, `>:not(.a)`):  .row:has(.k) .sw>*{...}
        -> the browser can no longer tell which elements a change may touch and restyles everything

Write the fact as a class instead (see hasMirror in app-v2.js) or put `:has()` on the element being styled.
find(css) returns the offending selectors; build.py prints them and stops the build.
"""
import re

BIG = re.compile(r'(?:^|[\s>+~])(?:html|body|\.tb-root(?:\.[\w-]+)*|#epPage|#egDrawer|#egTable(?:#egTable)*|(?:[\w-]*\.)?eg-tbl|\.eg-screen(?:\[[^\]]*\])?)$')


def _split(s, seps):
    """split at top level (outside brackets) on any of the characters in seps"""
    out, depth, cur = [], 0, ''
    for ch in s:
        if ch in '([':
            depth += 1
        elif ch in ')]':
            depth -= 1
        if depth == 0 and ch in seps:
            out.append(cur); cur = ''
        else:
            cur += ch
    out.append(cur)
    return out


def _strip(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    return css


def selectors(css):
    """every selector of every style rule, at-rules unwrapped"""
    css = _strip(css)
    i, n, start = 0, len(css), 0
    stack = []
    while i < n:
        ch = css[i]
        if ch == '{':
            pre = css[start:i].strip()
            if pre.startswith('@'):
                kind = pre.split(None, 1)[0].split('(')[0]
                if kind in ('@media', '@supports', '@layer', '@container'):
                    stack.append('group'); start = i + 1
                else:  # @keyframes, @font-face ...: skip the whole block
                    depth, i = 1, i + 1
                    while i < n and depth:
                        depth += (css[i] == '{') - (css[i] == '}'); i += 1
                    start = i; continue
            else:
                for sel in _split(pre, ','):
                    if sel.strip():
                        yield sel.strip()
                depth, i = 1, i + 1
                while i < n and depth:
                    depth += (css[i] == '{') - (css[i] == '}'); i += 1
                start = i; continue
        elif ch == '}':
            if stack: stack.pop()
            start = i + 1
        i += 1


def check(sel):
    """'' when fine, else the reason"""
    pos = 0
    while True:
        k = sel.find(':has(', pos)
        if k < 0:
            return ''
        depth, j = 0, k + 4
        while j < len(sel):
            depth += (sel[j] == '(') - (sel[j] == ')')
            j += 1
            if depth == 0:
                break
        pos = j
        # is :has() itself inside brackets (e.g. :is(.a,:has(.b)))? then look at what follows the outer bracket
        outer, d = j, 0
        for c in sel[:k]:
            d += (c in '([') - (c in ')]')
        rest = sel[j:]
        while d > 0 and rest:
            dd, m = 1, 0
            while m < len(rest) and dd:
                dd += (rest[m] in '([') - (rest[m] in ')]'); m += 1
            rest = rest[m:]; d -= 1
        parts = [p for p in re.split(r'\s*[>+~]\s*|\s+', re.sub(r'\([^()]*(?:\([^()]*\)[^()]*)*\)', '()', rest).strip()) if p != '']
        goes_on = bool(re.search(r'[\s>+~]', re.sub(r'\([^()]*(?:\([^()]*\)[^()]*)*\)', '()', rest).strip())) or (rest[:1] in ' >+~' and rest.strip() != '')
        if not goes_on:
            continue
        before = sel[:k]
        if BIG.search(before):
            return 'BIG'
        last = parts[-1] if parts else ''
        bare = re.sub(r':{1,2}(?!is\b|where\b)[\w-]+(\(\))?', '', last)
        if bare in ('', '*'):
            return 'ANY'


def find(css):
    return [(r, s) for s in selectors(css) for r in [check(s)] if r]


if __name__ == '__main__':
    import sys
    for f in sys.argv[1:]:
        bad = find(open(f, encoding='utf8').read())
        print(f, len(bad))
        for r, s in bad:
            print('  ', r, s[:200])
