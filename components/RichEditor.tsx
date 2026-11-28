'use client'
import { useEditor, EditorContent, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import TextAlign from '@tiptap/extension-text-align'
import Placeholder from '@tiptap/extension-placeholder'
import Highlight from '@tiptap/extension-highlight'
import { TextStyle, Color, FontSize } from '@tiptap/extension-text-style'
import Youtube from '@tiptap/extension-youtube'
import { createClient } from '../app/lib/supabase/client'
import { useState, useRef, useEffect } from 'react'
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough, Highlighter,
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  List, ListOrdered, Quote, Minus, Link as LinkIcon, Unlink,
  Undo2, Redo2, ImagePlus, FileText, Clapperboard, RemoveFormatting,
  Palette, Trash2, Maximize2, Minimize2,
} from 'lucide-react'

type Props = {
  value: string
  onChange: (val: string) => void
  placeholder?: string
}

// Ảnh có thêm 2 thuộc tính: vị trí (trái / giữa / phải) và độ rộng
const SmartImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      align: {
        default: 'center',
        parseHTML: el => el.getAttribute('data-align') || 'center',
        renderHTML: attrs => ({ 'data-align': attrs.align }),
      },
      width: {
        default: '100%',
        parseHTML: el => el.getAttribute('data-width') || '100%',
        renderHTML: attrs => ({ 'data-width': attrs.width, style: `width:${attrs.width}` }),
      },
    }
  },
})

const COLORS = [
  { name: 'Mặc định', value: '' },
  { name: 'Xám', value: '#6b7280' },
  { name: 'Đỏ hồng', value: '#e11d48' },
  { name: 'Cam', value: '#d97706' },
  { name: 'Xanh lá', value: '#059669' },
  { name: 'Xanh dương', value: '#2563eb' },
  { name: 'Tím', value: '#7c3aed' },
]

const SIZES = [
  { name: 'Chữ nhỏ', value: '0.875em' },
  { name: 'Chữ thường', value: '' },
  { name: 'Chữ lớn', value: '1.2em' },
  { name: 'Chữ rất lớn', value: '1.45em' },
]

export default function RichEditor({ value, onChange, placeholder }: Props) {
  const supabase = createClient()
  const [uploading, setUploading] = useState(false)
  const [showColors, setShowColors] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [panel, setPanel] = useState<null | 'link' | 'youtube' | 'caption'>(null)
  const [panelValue, setPanelValue] = useState('')
  const loadedInitial = useRef(false)

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, HTMLAttributes: { target: '_blank', rel: 'noopener' } },
      }),
      TextAlign.configure({ types: ['heading', 'paragraph'], alignments: ['left', 'center', 'right', 'justify'] }),
      TextStyle,
      Color,
      FontSize,
      Highlight.configure({ multicolor: false }),
      SmartImage.configure({ inline: false, allowBase64: false }),
      Youtube.configure({ width: 640, height: 360, nocookie: true, HTMLAttributes: { class: 'post-video' } }),
      Placeholder.configure({ placeholder: placeholder || 'Viết nội dung ở đây...' }),
    ],
    content: value,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  })

  // Trang Sửa bài tải nội dung sau khi trình soạn thảo đã mở → nạp vào một lần
  useEffect(() => {
    if (!editor || loadedInitial.current) return
    if (value && editor.isEmpty) {
      editor.commands.setContent(value, { emitUpdate: false })
      loadedInitial.current = true
    }
  }, [editor, value])

  const uploadFile = async (file: File) => {
    setUploading(true)
    const ext = file.name.split('.').pop()
    const folder = file.type === 'application/pdf' ? 'sheets' : 'posts'
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await supabase.storage.from('anna-images').upload(fileName, file)
    if (error) { alert('Lỗi tải lên: ' + error.message); setUploading(false); return null }
    const { data } = supabase.storage.from('anna-images').getPublicUrl(fileName)
    setUploading(false)
    return data.publicUrl
  }

  const handleImageUpload = async (file: File) => {
    const url = await uploadFile(file)
    if (!url || !editor) return
    editor.chain().focus().setImage({ src: url, alt: '' }).run()
    // Chọn ngay ảnh vừa chèn để chỉnh vị trí / kích thước / chú thích
    let imgPos = -1
    editor.state.doc.descendants((node, pos) => {
      if (node.type.name === 'image' && node.attrs.src === url) imgPos = pos
    })
    if (imgPos >= 0) editor.commands.setNodeSelection(imgPos)
  }

  const handlePdfUpload = async (file: File) => {
    const url = await uploadFile(file)
    if (!url || !editor) return
    editor.chain().focus().insertContent(
      `<p><a href="${url}" target="_blank" rel="noopener">📄 ${file.name} — Xem / tải PDF</a></p>`
    ).run()
  }

  const openPanel = (type: 'link' | 'youtube' | 'caption') => {
    if (!editor) return
    setPanelValue(type === 'link' ? (editor.getAttributes('link').href || '') : '')
    setPanel(type)
  }

  const applyPanel = () => {
    if (!editor) return
    const v = panelValue.trim()
    if (panel === 'link') {
      if (!v) editor.chain().focus().extendMarkRange('link').unsetLink().run()
      else editor.chain().focus().extendMarkRange('link').setLink({ href: /^https?:\/\//.test(v) ? v : `https://${v}` }).run()
    }
    if (panel === 'youtube' && v) {
      editor.chain().focus().setYoutubeVideo({ src: v }).run()
    }
    if (panel === 'caption' && v) {
      // Chú thích: dòng chữ nghiêng, nhỏ, canh giữa ngay dưới ảnh
      const pos = editor.state.selection.to
      editor.chain().focus().insertContentAt(pos, {
        type: 'paragraph',
        attrs: { textAlign: 'center' },
        content: [{ type: 'text', text: v, marks: [{ type: 'italic' }, { type: 'textStyle', attrs: { color: '#6b7280', fontSize: '0.875em' } }] }],
      }).run()
    }
    setPanel(null)
    setPanelValue('')
  }

  if (!editor) {
    return <div className="border rounded-xl min-h-64 bg-gray-50 animate-pulse" />
  }
  const st = readState(editor)

  const B = ({ on, active, disabled, title, children }: { on: () => void; active?: boolean; disabled?: boolean; title: string; children: React.ReactNode }) => (
    <button type="button" onMouseDown={e => e.preventDefault()} onClick={on} disabled={disabled} title={title} aria-label={title}
      className={`h-8 min-w-8 px-1.5 inline-flex items-center justify-center rounded-md text-sm transition-colors
        ${active ? 'bg-rose-500 text-white' : 'text-gray-600 hover:bg-gray-200/70'}
        ${disabled ? 'opacity-30 cursor-not-allowed' : ''}`}>
      {children}
    </button>
  )
  const Sep = () => <div className="w-px h-6 bg-gray-200 mx-1 self-center" />
  const blockValue = st.h2 ? 'h2' : st.h3 ? 'h3' : 'p'

  return (
    <div className={fullscreen ? 'fixed inset-0 z-[60] bg-white flex flex-col' : 'border rounded-xl bg-white'}>
      {/* THANH CÔNG CỤ */}
      <div className={`sticky top-0 z-10 bg-gray-50/95 backdrop-blur border-b ${fullscreen ? '' : 'rounded-t-xl'}`}>
        <div className="flex flex-wrap items-center gap-0.5 p-1.5">
          <B on={() => editor.chain().focus().undo().run()} disabled={!st.canUndo} title="Hoàn tác (Ctrl+Z)"><Undo2 size={16} /></B>
          <B on={() => editor.chain().focus().redo().run()} disabled={!st.canRedo} title="Làm lại (Ctrl+Y)"><Redo2 size={16} /></B>
          <Sep />

          <select value={blockValue} title="Kiểu đoạn"
            onChange={e => {
              const v = e.target.value
              if (v === 'p') editor.chain().focus().setParagraph().run()
              else editor.chain().focus().toggleHeading({ level: v === 'h2' ? 2 : 3 }).run()
            }}
            className="h-8 px-2 text-sm rounded-md border border-gray-200 bg-white text-gray-700 focus:outline-none">
            <option value="p">Đoạn văn</option>
            <option value="h2">Tiêu đề lớn</option>
            <option value="h3">Tiêu đề nhỏ</option>
          </select>
          <select value={st.size} title="Cỡ chữ"
            onChange={e => {
              const v = e.target.value
              if (v) editor.chain().focus().setFontSize(v).run()
              else editor.chain().focus().unsetFontSize().run()
            }}
            className="h-8 px-2 text-sm rounded-md border border-gray-200 bg-white text-gray-700 focus:outline-none ml-1">
            {SIZES.map(s => <option key={s.name} value={s.value}>{s.name}</option>)}
          </select>
          <Sep />

          <B on={() => editor.chain().focus().toggleBold().run()} active={st.bold} title="Đậm (Ctrl+B)"><Bold size={16} /></B>
          <B on={() => editor.chain().focus().toggleItalic().run()} active={st.italic} title="Nghiêng (Ctrl+I)"><Italic size={16} /></B>
          <B on={() => editor.chain().focus().toggleUnderline().run()} active={st.underline} title="Gạch chân (Ctrl+U)"><UnderlineIcon size={16} /></B>
          <B on={() => editor.chain().focus().toggleStrike().run()} active={st.strike} title="Gạch ngang"><Strikethrough size={16} /></B>
          <B on={() => editor.chain().focus().toggleHighlight().run()} active={st.highlight} title="Tô nền vàng"><Highlighter size={16} /></B>
          <div className="relative">
            <B on={() => setShowColors(v => !v)} active={showColors} title="Màu chữ">
              <span className="flex flex-col items-center leading-none">
                <Palette size={15} />
                <span className="w-4 h-1 rounded-full mt-0.5" style={{ background: st.color || '#374151' }} />
              </span>
            </B>
            {showColors && (
              <div className="absolute left-0 top-9 z-20 bg-white border rounded-xl shadow-lg p-2 flex gap-1.5">
                {COLORS.map(c => (
                  <button key={c.name} type="button" title={c.name} onMouseDown={e => e.preventDefault()}
                    onClick={() => {
                      if (c.value) editor.chain().focus().setColor(c.value).run()
                      else editor.chain().focus().unsetColor().run()
                      setShowColors(false)
                    }}
                    className={`w-6 h-6 rounded-full border-2 ${st.color === c.value ? 'border-gray-800' : 'border-white ring-1 ring-gray-200'}`}
                    style={{ background: c.value || 'linear-gradient(135deg,#fff 45%,#ef4444 50%,#fff 55%)' }} />
                ))}
              </div>
            )}
          </div>
          <Sep />

          <B on={() => editor.chain().focus().setTextAlign('left').run()} active={st.left} title="Canh trái"><AlignLeft size={16} /></B>
          <B on={() => editor.chain().focus().setTextAlign('center').run()} active={st.center} title="Canh giữa"><AlignCenter size={16} /></B>
          <B on={() => editor.chain().focus().setTextAlign('right').run()} active={st.right} title="Canh phải"><AlignRight size={16} /></B>
          <B on={() => editor.chain().focus().unsetTextAlign().run()} active={st.justify} title="Canh đều hai bên (mặc định)"><AlignJustify size={16} /></B>
          <Sep />

          <B on={() => editor.chain().focus().toggleBulletList().run()} active={st.bullet} title="Danh sách chấm"><List size={16} /></B>
          <B on={() => editor.chain().focus().toggleOrderedList().run()} active={st.ordered} title="Danh sách số"><ListOrdered size={16} /></B>
          <B on={() => editor.chain().focus().toggleBlockquote().run()} active={st.quote} title="Trích dẫn"><Quote size={16} /></B>
          <B on={() => editor.chain().focus().setHorizontalRule().run()} title="Đường kẻ ngang"><Minus size={16} /></B>
          <Sep />

          <B on={() => openPanel('link')} active={st.link} title="Chèn liên kết"><LinkIcon size={16} /></B>
          {st.link && <B on={() => editor.chain().focus().extendMarkRange('link').unsetLink().run()} title="Bỏ liên kết"><Unlink size={16} /></B>}
          <label title="Chèn ảnh" className={`h-8 min-w-8 px-1.5 inline-flex items-center justify-center rounded-md cursor-pointer transition-colors ${uploading ? 'opacity-40' : 'text-gray-600 hover:bg-gray-200/70'}`}>
            <ImagePlus size={16} />
            <input type="file" accept="image/*" className="hidden" disabled={uploading}
              onChange={e => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); e.target.value = '' }} />
          </label>
          <B on={() => openPanel('youtube')} title="Chèn video YouTube"><Clapperboard size={16} /></B>
          <label title="Chèn file PDF" className={`h-8 min-w-8 px-1.5 inline-flex items-center justify-center rounded-md cursor-pointer transition-colors ${uploading ? 'opacity-40' : 'text-gray-600 hover:bg-gray-200/70'}`}>
            <FileText size={16} />
            <input type="file" accept="application/pdf" className="hidden" disabled={uploading}
              onChange={e => { const f = e.target.files?.[0]; if (f) handlePdfUpload(f); e.target.value = '' }} />
          </label>
          <Sep />

          <B on={() => editor.chain().focus().unsetAllMarks().unsetTextAlign().clearNodes().run()} title="Xóa định dạng"><RemoveFormatting size={16} /></B>
          <B on={() => setFullscreen(f => !f)} title={fullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}>
            {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </B>
          {uploading && <span className="text-xs text-rose-500 ml-2 animate-pulse">Đang tải lên…</span>}
        </div>

        {/* Thanh chỉnh ảnh — chỉ hiện khi đang chọn một ảnh */}
        {st.image && (
          <div className="flex flex-wrap items-center gap-1 px-2 py-1.5 border-t bg-amber-50 text-xs">
            <span className="text-amber-700 font-medium mr-1">Ảnh:</span>
            {([['left', 'Bên trái'], ['center', 'Giữa'], ['right', 'Bên phải']] as const).map(([a, l]) => (
              <button key={a} type="button" onMouseDown={e => e.preventDefault()}
                onClick={() => editor.chain().focus().updateAttributes('image', { align: a, width: a === 'center' ? (st.imgWidth || '100%') : (st.imgWidth === '100%' ? '50%' : st.imgWidth) }).run()}
                className={`px-2.5 py-1 rounded-full border ${st.imgAlign === a ? 'bg-rose-500 text-white border-rose-500' : 'bg-white border-gray-200 text-gray-600'}`}>{l}</button>
            ))}
            <span className="w-px h-5 bg-amber-200 mx-1" />
            {['33%', '50%', '75%', '100%'].map(w => (
              <button key={w} type="button" onMouseDown={e => e.preventDefault()}
                onClick={() => editor.chain().focus().updateAttributes('image', { width: w }).run()}
                className={`px-2.5 py-1 rounded-full border ${st.imgWidth === w ? 'bg-rose-500 text-white border-rose-500' : 'bg-white border-gray-200 text-gray-600'}`}>{w}</button>
            ))}
            <span className="w-px h-5 bg-amber-200 mx-1" />
            <button type="button" onClick={() => openPanel('caption')} className="px-2.5 py-1 rounded-full border bg-white border-gray-200 text-gray-600">+ Chú thích</button>
            <button type="button" onClick={() => editor.chain().focus().deleteSelection().run()} className="px-2 py-1 rounded-full text-red-500 hover:bg-red-50 inline-flex items-center gap-1">
              <Trash2 size={13} /> Xóa ảnh
            </button>
          </div>
        )}

        {/* Ô nhập nhanh: liên kết / YouTube / chú thích ảnh */}
        {panel && (
          <div className="flex items-center gap-2 px-2 py-2 border-t bg-white">
            <span className="text-xs text-gray-500 whitespace-nowrap">
              {panel === 'link' ? 'Liên kết:' : panel === 'youtube' ? 'Link YouTube:' : 'Chú thích ảnh:'}
            </span>
            <input autoFocus value={panelValue} onChange={e => setPanelValue(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); applyPanel() } if (e.key === 'Escape') setPanel(null) }}
              placeholder={panel === 'link' ? 'https://…  (để trống = bỏ liên kết)' : panel === 'youtube' ? 'https://youtu.be/…' : 'Anna tại buổi biểu diễn SOS 2025'}
              className="flex-1 px-3 py-1.5 border rounded-lg text-sm focus:outline-none focus:border-rose-300" />
            <button type="button" onClick={applyPanel} className="px-3 py-1.5 bg-rose-500 text-white rounded-lg text-sm hover:bg-rose-600">Xong</button>
            <button type="button" onClick={() => setPanel(null)} className="px-3 py-1.5 border rounded-lg text-sm hover:bg-gray-50">Hủy</button>
          </div>
        )}
      </div>

      {/* VÙNG SOẠN THẢO */}
      <div className={fullscreen ? 'flex-1 overflow-y-auto' : ''}>
        <EditorContent editor={editor}
          className={`post-content editor-area px-5 py-4 ${fullscreen ? 'max-w-3xl mx-auto py-10 min-h-full' : 'min-h-72'}`} />
      </div>

      <div className={`flex justify-between px-4 py-1.5 border-t text-[11px] text-gray-400 ${fullscreen ? '' : 'rounded-b-xl'} bg-gray-50`}>
        <span>Mẹo: chọn ảnh để đổi vị trí, kích thước, thêm chú thích</span>
        <span>{st.words} từ</span>
      </div>

      <style>{`
        .editor-area .ProseMirror { outline: none; min-height: inherit; }
        .editor-area .ProseMirror p.is-editor-empty:first-child::before { content: attr(data-placeholder); color: #aaa; pointer-events: none; float: left; height: 0; }
        .editor-area .ProseMirror img.ProseMirror-selectednode { outline: 3px solid #fb7185; outline-offset: 2px; }
        .editor-area .ProseMirror div[data-youtube-video].ProseMirror-selectednode { outline: 3px solid #fb7185; }
      `}</style>
    </div>
  )
}

// Trạng thái các nút trên thanh công cụ
function readState(e: Editor) {
  const isL = e.isActive({ textAlign: 'left' }), isC = e.isActive({ textAlign: 'center' }), isR = e.isActive({ textAlign: 'right' })
  return {
    bold: e.isActive('bold'), italic: e.isActive('italic'), underline: e.isActive('underline'),
    strike: e.isActive('strike'), highlight: e.isActive('highlight'), link: e.isActive('link'),
    h2: e.isActive('heading', { level: 2 }), h3: e.isActive('heading', { level: 3 }),
    left: isL, center: isC, right: isR, justify: !isL && !isC && !isR,
    bullet: e.isActive('bulletList'), ordered: e.isActive('orderedList'), quote: e.isActive('blockquote'),
    image: e.isActive('image'),
    imgAlign: e.getAttributes('image').align as string | undefined,
    imgWidth: e.getAttributes('image').width as string | undefined,
    color: (e.getAttributes('textStyle').color as string) || '',
    size: (e.getAttributes('textStyle').fontSize as string) || '',
    canUndo: e.can().undo(), canRedo: e.can().redo(),
    words: e.getText().trim().split(/\s+/).filter(Boolean).length,
  }
}
