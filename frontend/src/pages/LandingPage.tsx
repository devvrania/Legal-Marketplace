import { Link } from 'react-router-dom';

export const LandingPage = () => {
  return (
    <section className="grid-two items-center">
      <div>
        <h1 className="text-4xl font-bold text-slate-900">Build trusted legal partnerships</h1>
        <p className="mt-4 text-lg text-slate-600">
          Clients securely share their legal cases while lawyers submit tailored quotes. Accept a proposal, pay through
          Stripe, and collaborate in a secure workspace.
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          <Link className="button-primary" to="/signup/client">
            I am a client
          </Link>
          <Link className="button-secondary" to="/signup/lawyer">
            I am a lawyer
          </Link>
        </div>
      </div>
      <div className="card">
        <h2 className="text-xl font-semibold text-slate-900">Evaluation Accounts</h2>
        <ul className="mt-4 space-y-3 text-sm">
          <li>
            <span className="font-medium text-slate-900">Client:</span> devv.rania@gmail.com / Akaza21@
          </li>
          <li>
            <span className="font-medium text-slate-900">Lawyer:</span> rania.nasir@devsinc.com / Akaza21@
          </li>
        </ul>
        <p className="mt-6 text-xs text-slate-500">
          These accounts are pre-seeded for reviewers. Feel free to create new accounts during the evaluation.
        </p>
      </div>
    </section>
  );
};


