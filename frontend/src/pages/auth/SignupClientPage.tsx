import { FormEvent, useState } from 'react';
import { useAuthStore } from '../../store/auth-store';

export const SignupClientPage = () => {
  const { signupClient } = useAuthStore();
  const [form, setForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: ''
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signupClient(form);
    } catch (err) {
      setError((err as Error).message ?? 'Unable to create account, please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-lg">
      <div className="card">
        <h1 className="text-2xl font-semibold text-slate-900">Create a client account</h1>
        <form className="mt-6 form-grid" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" required value={form.email} onChange={handleChange('email')} />
          </div>
          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" required value={form.password} onChange={handleChange('password')} />
            <span className="text-xs text-slate-500">
              8+ characters, include uppercase, lowercase, number, and special character.
            </span>
          </div>
          <div className="form-field">
            <label htmlFor="firstName">First name (optional)</label>
            <input id="firstName" type="text" value={form.firstName} onChange={handleChange('firstName')} />
          </div>
          <div className="form-field">
            <label htmlFor="lastName">Last name (optional)</label>
            <input id="lastName" type="text" value={form.lastName} onChange={handleChange('lastName')} />
          </div>
          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="button-primary" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign up as client'}
          </button>
        </form>
      </div>
    </section>
  );
};


