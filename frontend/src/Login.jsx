import { useState } from 'react';

function Login({ onLoginSuccess }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isRegistering, setIsRegistering] = useState(false);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        const endpoint = isRegistering ? 'register' : 'login';

        try {
            const res = await fetch(`http://localhost:5001/api/auth/${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Something went wrong');
            }

            if (isRegistering) {
                setIsRegistering(false);
                setError('Registered! Now log in.');
            } else {
                localStorage.setItem('token', data.token);
                onLoginSuccess(data.token);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-shell">
            <h1 className="app-title">{isRegistering ? 'Create account' : 'Log in'}</h1>
            <form onSubmit={handleSubmit} className="auth-card">
                <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button className="btn" type="submit" disabled={loading}>
                    {loading ? 'Please wait...' : isRegistering ? 'Register' : 'Log in'}
                </button>
            </form>
            {error && <div className="error-banner">{error}</div>}
            <p style={{ color: '#9D9AA3', fontSize: '13px', marginTop: '12px' }}>
                {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
                <span style={{ color: '#5B8C7B', cursor: 'pointer' }} onClick={() => setIsRegistering(!isRegistering)}>
                    {isRegistering ? 'Log in' : 'Register'}
                </span>
            </p>
        </div>
    );
}

export default Login;