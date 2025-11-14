import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateCase } from '../../hooks/useClientCases';

interface FileWithPreview extends File {
  previewUrl?: string;
}

export const ClientCreateCasePage = () => {
  const navigate = useNavigate();
  const createCase = useCreateCase();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) return;
    const selectedFiles = Array.from(event.target.files);
    setFiles(selectedFiles as FileWithPreview[]);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('category', category);
    formData.append('description', description);
    files.forEach((file) => formData.append('files', file));

    try {
      const created = await createCase.mutateAsync(formData);
      navigate(`/client/cases/${created.id}`, { replace: true });
    } catch (err) {
      setError((err as Error).message ?? 'Failed to create case. Please try again.');
    }
  };

  return (
    <section className="mx-auto max-w-2xl">
      <div className="card">
        <h1 className="text-2xl font-semibold text-slate-900">Create a legal case</h1>
        <p className="mt-2 text-sm text-slate-500">
          Provide enough context for lawyers to evaluate the scope. Files are stored securely and remain hidden until a
          quote is accepted.
        </p>
        <form className="mt-6 form-grid" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="title">Title</label>
            <input id="title" required value={title} onChange={(event) => setTitle(event.target.value)} />
          </div>
          <div className="form-field">
            <label htmlFor="category">Category</label>
            <input id="category" required value={category} onChange={(event) => setCategory(event.target.value)} />
          </div>
          <div className="form-field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              required
              rows={6}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <span className="text-xs text-slate-500">
              Do not include sensitive personal identifiers here. These will only be shared with the accepted lawyer.
            </span>
          </div>
          <div className="form-field">
            <label htmlFor="files">Upload files (PDF or PNG, max 10)</label>
            <input id="files" type="file" accept=".pdf,.png" multiple onChange={handleFileChange} />
            {files.length > 0 && <p className="text-xs text-slate-500">{files.length} file(s) selected.</p>}
          </div>
          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="button-primary" disabled={createCase.isPending}>
            {createCase.isPending ? 'Creating...' : 'Submit case'}
          </button>
        </form>
      </div>
    </section>
  );
};


