'use client';
import { useState, useRef } from 'react';
import { toast } from './Toast';

export default function ImageUploader({ value = [], onChange, maxImages = 4 }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef();

  async function uploadFiles(files) {
    if (!files.length) return;
    if (value.length + files.length > maxImages) {
      toast(`Max ${maxImages} images allowed`, 'error');
      return;
    }
    setUploading(true);
    const formData = new FormData();
    Array.from(files).forEach(f => formData.append('files', f));
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.urls) onChange([...value, ...data.urls]);
      else toast(data.error || 'Upload failed', 'error');
    } catch {
      toast('Upload failed', 'error');
    }
    setUploading(false);
  }

  function removeImage(idx) {
    onChange(value.filter((_, i) => i !== idx));
  }

  return (
    <div>
      <div
        className={`image-uploader ${dragging ? 'drag-over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => {
          e.preventDefault();
          setDragging(false);
          uploadFiles(e.dataTransfer.files);
        }}
      >
        {uploading ? (
          <div>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⏳</div>
            <p style={{ color: 'var(--text-muted)' }}>Uploading…</p>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📷</div>
            <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
              {value.length < maxImages ? 'Click or drag photos here' : 'Max images reached'}
            </p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Up to {maxImages} images · JPG, PNG, WebP
            </p>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={e => uploadFiles(e.target.files)}
      />

      {value.length > 0 && (
        <div className="image-previews">
          {value.map((url, i) => (
            <div key={i} className="image-preview">
              <img src={url} alt={`preview-${i}`} />
              <button
                type="button"
                className="image-preview-remove"
                onClick={() => removeImage(i)}
              >✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
