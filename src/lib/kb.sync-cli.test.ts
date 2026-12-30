import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';

it('从指定源同步 Unicode 路径及相对链接，且不导入个人记录', () => {
  const root = mkdtempSync(join(tmpdir(), 'blog-kb-sync-'));
  try {
    const script = join(root, 'scripts', 'sync-kb.mjs');
    mkdirSync(join(root, 'scripts'));
    copyFileSync(join(process.cwd(), 'scripts', 'sync-kb.mjs'), script);
    const source = join(root, '知识库 源');
    const dest = join(root, 'src', 'content', 'kb');
    mkdirSync(join(source, '00-索引'), { recursive: true });
    mkdirSync(join(source, '02-公基', '01-政治'), { recursive: true });
    writeFileSync(join(source, '00-索引', '错题本.md'), '# 错题本\n');
    writeFileSync(join(source, '00-索引', '学习进度.md'), '# 学习进度\n');
    writeFileSync(join(source, '00-索引', '每日作息与状态管理.md'), '# 个人作息安排\n');
    writeFileSync(join(source, '00-索引', 'index.md'), '# 目录\r\n\r\n[讲义](../02-公基/01-政治/测试 讲义.md)\r\n');
    writeFileSync(join(source, '02-公基', '01-政治', '测试 讲义.md'), '# 示例讲义\r\n\r\n练习正文。\r\n');

    const env = { ...process.env, KB_SOURCE_DIR: source };
    execFileSync(process.execPath, [script, '--dry'], { env });
    expect(existsSync(dest)).toBe(false);
    execFileSync(process.execPath, [script], { env });
    expect(existsSync(join(dest, '00-索引', '错题本.md'))).toBe(true);
    expect(existsSync(join(dest, '00-索引', '学习进度.md'))).toBe(true);
    expect(existsSync(join(dest, '00-索引', '每日作息与状态管理.md'))).toBe(false);
    expect(readFileSync(join(dest, '00-索引', 'index.md'), 'utf8')).toContain('[讲义](/kb/02-公基/01-政治/测试-讲义)');
    const note = readFileSync(join(dest, '02-公基', '01-政治', '测试-讲义.md'), 'utf8');
    expect(note).toContain('module: "01-政治"');
    expect(note).toContain('练习正文。');
    expect(note).not.toContain('\r');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
