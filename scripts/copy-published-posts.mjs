// 公開中（published: true）の記事だけを public/posts にコピーする（下書きを本番で配信しない）
import fs from 'fs'
import matter from 'gray-matter'

fs.rmSync('public/posts', { recursive: true, force: true })
fs.mkdirSync('public/posts', { recursive: true })

for (const file of fs.readdirSync('posts')) {
  if (!file.endsWith('.md')) continue
  const { data } = matter(fs.readFileSync(`posts/${file}`, 'utf8'))
  if (data.published === true) fs.copyFileSync(`posts/${file}`, `public/posts/${file}`)
}
