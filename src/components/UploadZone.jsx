import { useRef, useState } from 'react'
import { Upload, FileText, X, CheckCircle } from 'lucide-react'

export default function UploadZone({ onFileAccepted, file, onRemove }) {
  const inputRef = useRef()
  const [dragging, setDragging] = useState(false)

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f && isValid(f)) onFileAccepted(f)
  }

  function handleChange(e) {
    const f = e.target.files[0]
    if (f && isValid(f)) onFileAccepted(f)
  }

  function isValid(f) {
    return f.type === 'application/pdf' || f.name.endsWith('.txt') || f.type === 'text/plain'
  }

  if (file) return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0.5rem' }}>
      <div style={{ width: 40, height: 40, background: 'var(--green-dim)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <CheckCircle size={18} color="var(--green)" />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</div>
        <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{(file.size / 1024).toFixed(1)} KB</div>
      </div>
      <button onClick={onRemove} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', padding: 4, display: 'flex', borderRadius: 6, transition: 'color 0.2s' }}
        onMouseOver={e => e.currentTarget.style.color = 'var(--red)'}
        onMouseOut={e => e.currentTarget.style.color = 'var(--text-3)'}>
        <X size={15} />
      </button>
    </div>
  )

  return (
    <div
      onClick={() => inputRef.current.click()}
      onDragOver={e => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      style={{
        border: `2px dashed ${dragging ? 'var(--purple)' : 'var(--border)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: '2.5rem 1.5rem',
        textAlign: 'center',
        cursor: 'pointer',
        background: dragging ? 'var(--purple-dim)' : 'transparent',
        transition: 'all 0.2s'
      }}
    >
      <div style={{ width: 48, height: 48, background: 'var(--purple-dim)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.875rem' }}>
        <Upload size={20} color="var(--purple-light)" />
      </div>
      <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Drop your resume here</p>
      <p style={{ fontSize: 12, color: 'var(--text-3)' }}>PDF or TXT · Max 10 MB</p>
      <input ref={inputRef} type="file" accept=".pdf,.txt,text/plain,application/pdf" onChange={handleChange} style={{ display: 'none' }} />
    </div>
  )
}
