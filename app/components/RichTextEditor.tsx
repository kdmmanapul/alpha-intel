'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import { useCallback, useEffect, useState } from 'react';

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

function convertPlainTextToHtml(text: string): string {
  if (!text) return '';

  const hasHtmlTags = /<[a-z][\s\S]*>/i.test(text);
  if (hasHtmlTags) return text;

  return text
    .split('\n\n')
    .map(paragraph => `<p>${paragraph.replace(/\n/g, '<br>')}</p>`)
    .join('');
}

export default function RichTextEditor({ content, onChange, placeholder }: RichTextEditorProps) {
  const [linkUrl, setLinkUrl] = useState('');
  const [showLinkInput, setShowLinkInput] = useState(false);

  const initialContent = convertPlainTextToHtml(content);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-[#A2FE00] underline hover:opacity-80 cursor-pointer',
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      }),
    ],
    content: initialContent,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none min-h-[300px] focus:outline-none',
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor) {
      const htmlContent = convertPlainTextToHtml(content);
      if (htmlContent !== editor.getHTML()) {
        editor.commands.setContent(htmlContent);
      }
    }
  }, [content, editor]);

  const setLink = useCallback(() => {
    if (!editor || !linkUrl) return;

    if (linkUrl === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }

    const url = linkUrl.startsWith('http') ? linkUrl : `https://${linkUrl}`;
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    setLinkUrl('');
    setShowLinkInput(false);
  }, [editor, linkUrl]);

  const removeLink = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
  }, [editor]);

  if (!editor) {
    return null;
  }

  const buttonStyle = (isActive: boolean) => ({
    backgroundColor: isActive ? 'rgba(162, 254, 0, 0.2)' : 'rgba(255, 255, 255, 0.05)',
    color: isActive ? '#A2FE00' : '#9CA3AF',
  });

  return (
    <div className="rounded-lg overflow-hidden" style={{ border: '1px solid rgba(255, 255, 255, 0.1)' }}>
      {/* Toolbar */}
      <div
        className="flex flex-wrap items-center gap-1 p-2 sticky top-0 z-10"
        style={{
          backgroundColor: 'rgba(20, 22, 20, 0.98)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(8px)',
        }}
      >
        {/* Text Formatting */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className="w-8 h-8 rounded flex items-center justify-center transition-colors hover:bg-white/10"
          style={buttonStyle(editor.isActive('bold'))}
          title="Bold"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className="w-8 h-8 rounded flex items-center justify-center transition-colors hover:bg-white/10"
          style={buttonStyle(editor.isActive('italic'))}
          title="Italic"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className="w-8 h-8 rounded flex items-center justify-center transition-colors hover:bg-white/10"
          style={buttonStyle(editor.isActive('strike'))}
          title="Strikethrough"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M10 19h4v-3h-4v3zM5 4v3h5v3h4V7h5V4H5zM3 14h18v-2H3v2z" />
          </svg>
        </button>

        <div className="w-px h-6 bg-white/10 mx-1" />

        {/* Headings */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className="w-8 h-8 rounded flex items-center justify-center transition-colors hover:bg-white/10 text-sm font-bold"
          style={buttonStyle(editor.isActive('heading', { level: 1 }))}
          title="Heading 1"
        >
          H1
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className="w-8 h-8 rounded flex items-center justify-center transition-colors hover:bg-white/10 text-sm font-bold"
          style={buttonStyle(editor.isActive('heading', { level: 2 }))}
          title="Heading 2"
        >
          H2
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className="w-8 h-8 rounded flex items-center justify-center transition-colors hover:bg-white/10 text-sm font-bold"
          style={buttonStyle(editor.isActive('heading', { level: 3 }))}
          title="Heading 3"
        >
          H3
        </button>

        <div className="w-px h-6 bg-white/10 mx-1" />

        {/* Lists */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className="w-8 h-8 rounded flex items-center justify-center transition-colors hover:bg-white/10"
          style={buttonStyle(editor.isActive('bulletList'))}
          title="Bullet List"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className="w-8 h-8 rounded flex items-center justify-center transition-colors hover:bg-white/10"
          style={buttonStyle(editor.isActive('orderedList'))}
          title="Numbered List"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2 17h2v.5H3v1h1v.5H2v1h3v-4H2v1zm1-9h1V4H2v1h1v3zm-1 3h1.8L2 13.1v.9h3v-1H3.2L5 10.9V10H2v1zm5-6v2h14V5H7zm0 14h14v-2H7v2zm0-6h14v-2H7v2z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className="w-8 h-8 rounded flex items-center justify-center transition-colors hover:bg-white/10"
          style={buttonStyle(editor.isActive('blockquote'))}
          title="Quote"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z" />
          </svg>
        </button>

        <div className="w-px h-6 bg-white/10 mx-1" />

        {/* Link */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowLinkInput(!showLinkInput)}
            className="w-8 h-8 rounded flex items-center justify-center transition-colors hover:bg-white/10"
            style={buttonStyle(editor.isActive('link') || showLinkInput)}
            title="Add Link"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z" />
            </svg>
          </button>

          {showLinkInput && (
            <div
              className="absolute top-full left-0 mt-2 p-2 rounded-lg z-50 flex gap-2"
              style={{
                backgroundColor: 'rgba(20, 22, 20, 0.98)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
              }}
            >
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="Enter URL..."
                className="w-48 px-2 py-1 rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#A2FE00]"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    setLink();
                  }
                }}
              />
              <button
                type="button"
                onClick={setLink}
                className="px-2 py-1 rounded text-xs text-black font-medium"
                style={{ backgroundColor: '#A2FE00' }}
              >
                Add
              </button>
              {editor.isActive('link') && (
                <button
                  type="button"
                  onClick={removeLink}
                  className="px-2 py-1 rounded text-xs text-red-400"
                  style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
                >
                  Remove
                </button>
              )}
            </div>
          )}
        </div>

        {editor.isActive('link') && (
          <button
            type="button"
            onClick={removeLink}
            className="w-8 h-8 rounded flex items-center justify-center transition-colors hover:bg-white/10"
            style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}
            title="Remove Link"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 7h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1 0 1.43-.98 2.63-2.31 2.98l1.46 1.46C20.88 15.61 22 13.95 22 12c0-2.76-2.24-5-5-5zm-1 4h-2.19l2 2H16v-2zM2 4.27l3.11 3.11C3.29 8.12 2 9.91 2 12c0 2.76 2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1 0-1.59 1.21-2.9 2.76-3.07L8.73 11H8v2h2.73L13 15.27V17h1.73l4.01 4L20 19.74 3.27 3 2 4.27z" />
            </svg>
          </button>
        )}

        <div className="w-px h-6 bg-white/10 mx-1" />

        {/* Code */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCode().run()}
          className="w-8 h-8 rounded flex items-center justify-center transition-colors hover:bg-white/10"
          style={buttonStyle(editor.isActive('code'))}
          title="Inline Code"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className="w-8 h-8 rounded flex items-center justify-center transition-colors hover:bg-white/10"
          style={buttonStyle(editor.isActive('codeBlock'))}
          title="Code Block"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H4V5h16v14zM6 7h12v2H6V7zm0 4h12v2H6v-2zm0 4h8v2H6v-2z" />
          </svg>
        </button>
      </div>

      {/* Editor Content */}
      <div
        className="p-4 overflow-y-auto"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          minHeight: '300px',
          maxHeight: '500px',
        }}
        onClick={() => editor.chain().focus().run()}
      >
        <EditorContent
          editor={editor}
          className="text-white"
          style={{
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
          }}
        />
        {editor.isEmpty && placeholder && (
          <p className="text-[#595959] pointer-events-none absolute top-4 left-4">
            {placeholder}
          </p>
        )}
      </div>

      {/* Styles for editor content */}
      <style jsx global>{`
        .ProseMirror {
          outline: none;
          min-height: 250px;
        }
        .ProseMirror h1 {
          font-size: 2em;
          font-weight: 700;
          margin-bottom: 0.5em;
          color: #F3F4F6;
        }
        .ProseMirror h2 {
          font-size: 1.5em;
          font-weight: 600;
          margin-bottom: 0.5em;
          color: #F3F4F6;
        }
        .ProseMirror h3 {
          font-size: 1.25em;
          font-weight: 600;
          margin-bottom: 0.5em;
          color: #F3F4F6;
        }
        .ProseMirror p {
          margin-bottom: 1em;
          line-height: 1.7;
          color: #D1D5DB;
        }
        .ProseMirror ul,
        .ProseMirror ol {
          padding-left: 1.5em;
          margin-bottom: 1em;
        }
        .ProseMirror li {
          margin-bottom: 0.25em;
          color: #D1D5DB;
        }
        .ProseMirror blockquote {
          border-left: 3px solid #A2FE00;
          padding-left: 1em;
          margin-left: 0;
          margin-bottom: 1em;
          color: #9CA3AF;
          font-style: italic;
        }
        .ProseMirror code {
          background-color: rgba(255, 255, 255, 0.1);
          padding: 0.2em 0.4em;
          border-radius: 4px;
          font-family: monospace;
          font-size: 0.9em;
          color: #A2FE00;
        }
        .ProseMirror pre {
          background-color: rgba(0, 0, 0, 0.3);
          padding: 1em;
          border-radius: 8px;
          margin-bottom: 1em;
          overflow-x: auto;
        }
        .ProseMirror pre code {
          background-color: transparent;
          padding: 0;
          color: #D1D5DB;
        }
        .ProseMirror a {
          color: #A2FE00;
          text-decoration: underline;
          cursor: pointer;
        }
        .ProseMirror a:hover {
          opacity: 0.8;
        }
        .ProseMirror-focused {
          outline: none;
        }
      `}</style>
    </div>
  );
}
