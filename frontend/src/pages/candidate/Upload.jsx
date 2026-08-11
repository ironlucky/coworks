import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { Card, PageHeader, Button } from '../../components/ui/Primitives';

function rememberApplication(id) {
  const raw = localStorage.getItem('coworks_applications');
  const list = raw ? JSON.parse(raw) : [];
  localStorage.setItem('coworks_applications', JSON.stringify([id, ...list]));
}

export default function Upload() {
  const [params] = useSearchParams();
  const role = params.get('role') || 'Software Engineer';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    if (!name) return;
    setSubmitting(true);
    try {
      const { id } = await api.post('/candidates', {
        name,
        email,
        role_applied: role,
        resume_filename: file?.name || 'resume.pdf',
      });
      rememberApplication(id);
      navigate(`/candidate/apply/${id}/skills`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-lg">
      <PageHeader eyebrow={`Applying · ${role}`} title="Upload your resume" description="We'll parse it into a skills checklist you can review before anything is tested." />
      <Card className="p-6">
        <form onSubmit={submit} className="flex flex-col gap-4">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); }}
            className={`border-2 border-dashed rounded-md2 py-8 px-4 text-center transition-colors ${dragOver ? 'border-teal bg-teal-soft' : 'border-line'}`}
          >
            <svg className="mx-auto mb-2 text-muted" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M12 16V4M12 4l-4 4M12 4l4 4" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
            </svg>
            <p className="text-sm text-ink font-medium">{file ? file.name : 'Drag and drop your resume'}</p>
            <p className="text-xs text-muted mt-1">PDF or DOCX, or a LinkedIn URL</p>
            <label className="inline-block mt-3">
              <input type="file" className="hidden" onChange={(e) => setFile(e.target.files[0])} accept=".pdf,.docx" />
              <span className="text-sm text-teal border-b border-dashed border-teal/50 cursor-pointer">browse files</span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <label className="text-sm">
              <span className="block text-xs text-muted mb-1">Full name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} required
                className="w-full border border-line rounded-md2 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal/30" placeholder="Jordan Rivera" />
            </label>
            <label className="text-sm">
              <span className="block text-xs text-muted mb-1">Email</span>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email"
                className="w-full border border-line rounded-md2 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal/30" placeholder="jordan@email.com" />
            </label>
          </div>

          <div className="bg-paper rounded-md2 px-3 py-2.5 text-xs text-muted leading-relaxed">
            What happens next: we extract a skills checklist from your resume, you confirm it, then we generate short tasks for each skill — usually 15–45 minutes total.
          </div>

          <Button type="submit" disabled={submitting || !name}>{submitting ? 'Parsing resume…' : 'Continue'}</Button>
        </form>
      </Card>
    </div>
  );
}
