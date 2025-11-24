import { render, screen } from '@testing-library/react'
import Home from '../pages/index'
import '@testing-library/jest-dom'

// Mock next-auth/react
jest.mock('next-auth/react', () => ({
    useSession: jest.fn(() => ({
        data: { user: { name: 'Test User', email: 'test@example.com' } },
        status: 'authenticated',
    })),
    SessionProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

// Mock next/router
jest.mock('next/router', () => ({
    useRouter: jest.fn(),
}))

describe('Home', () => {
    it('renders the dashboard by default', () => {
        render(<Home />)

        const headings = screen.getAllByText(/Dashboard/i)
        expect(headings.length).toBeGreaterThan(0)
    })
})
