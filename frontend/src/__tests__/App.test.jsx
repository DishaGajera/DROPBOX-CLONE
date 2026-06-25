import { render, screen, waitFor } from '@testing-library/react';
import App from '../App';

describe('App', () => {
    beforeEach(() => {
        global.fetch = jest.fn();
    });

    test('shows loading state initially, then displays files', async () => {
        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => [
                { _id: '1', originalName: 'resume.pdf', size: 1024 },
            ],
        });

        render(<App />);

        expect(screen.getByText(/loading files/i)).toBeInTheDocument();

        await waitFor(() => {
            expect(screen.getByText(/resume.pdf/i)).toBeInTheDocument();
        });
    });

    test('shows an error message when fetch fails', async () => {
        global.fetch.mockResolvedValueOnce({
            ok: false,
        });

        render(<App />);

        await waitFor(() => {
            expect(screen.getByText(/error: failed to fetch files/i)).toBeInTheDocument();
        });
    });
});