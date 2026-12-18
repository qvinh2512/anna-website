'use client'

import { createElement, useEffect, useState, type ReactNode } from 'react'

const allowed = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 'blockquote', 'hr', 'br', 'div', 'span'])
const blocked = new Set(['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'img', 'video', 'audio', 'form', 'input', 'button'])

function safeNode(node: Node, key: string): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent
  if (node.nodeType !== Node.ELEMENT_NODE) return null
  const e = node as HTMLElement
  const tag = e.tagName.toLowerCase()
  if (blocked.has(tag)) return null
  const children = Array.from(e.childNodes).map((n, i) => safeNode(n, key + '-' + i))
  if (!allowed.has(tag)) return createElement('span', { key }, children)
  const safeTag = tag === 'h1' ? 'h2' : tag
  if (safeTag === 'hr' || safeTag === 'br') return createElement(safeTag, { key })
  return createElement(safeTag, { key }, children)
}

export function ProfileContent({ content }: { content: string }) {
  const [nodes, setNodes] = useState<ReactNode[]>([])
  useEffect(() => {
    const template = document.createElement('template')
    template.innerHTML = content
    setNodes(Array.from(template.content.childNodes).map((node, i) => safeNode(node, String(i))))
  }, [content])
  return <article className="profile-copy post-content">{nodes}</article>
}

export function ProfilePrint() {
  return <button type="button" onClick={() => window.print()} className="rounded-full px-5 py-2.5 bg-[#382a2d] text-white text-sm font-medium shadow-sm hover:bg-[#7a4956]">In / Lưu PDF</button>
}
