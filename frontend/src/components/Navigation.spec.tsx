import { render, screen } from '@testing-library/react';
import Navigation from './Navigation';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
}));

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

const { usePathname } = jest.requireMock('next/navigation');

describe('Navigation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render the logo and brand name', () => {
    usePathname.mockReturnValue('/');
    
    render(<Navigation />);
    
    expect(screen.getByText('RandomImageAPI')).toBeInTheDocument();
    expect(screen.getByText('R')).toBeInTheDocument();
  });

  it('should render all navigation links', () => {
    usePathname.mockReturnValue('/');
    
    render(<Navigation />);
    
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'API Docs' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Live Preview' })).toBeInTheDocument();
  });

  it('should have correct href for navigation links', () => {
    usePathname.mockReturnValue('/');
    
    render(<Navigation />);
    
    const homeLink = screen.getByRole('link', { name: 'Home' });
    const docsLink = screen.getByRole('link', { name: 'API Docs' });
    const previewLink = screen.getByRole('link', { name: 'Live Preview' });
    
    expect(homeLink).toHaveAttribute('href', '/');
    expect(docsLink).toHaveAttribute('href', '/docs');
    expect(previewLink).toHaveAttribute('href', '/preview');
  });

  it('should highlight the active link when on home page', () => {
    usePathname.mockReturnValue('/');
    
    render(<Navigation />);
    
    const homeLink = screen.getByRole('link', { name: 'Home' });
    const docsLink = screen.getByRole('link', { name: 'API Docs' });
    
    expect(homeLink).toHaveClass('bg-purple-600');
    expect(homeLink).toHaveClass('text-white');
    expect(docsLink).toHaveClass('text-slate-300');
  });

  it('should highlight the active link when on docs page', () => {
    usePathname.mockReturnValue('/docs');
    
    render(<Navigation />);
    
    const homeLink = screen.getByRole('link', { name: 'Home' });
    const docsLink = screen.getByRole('link', { name: 'API Docs' });
    
    expect(homeLink).toHaveClass('text-slate-300');
    expect(docsLink).toHaveClass('bg-purple-600');
    expect(docsLink).toHaveClass('text-white');
  });

  it('should highlight the active link when on preview page', () => {
    usePathname.mockReturnValue('/preview');
    
    render(<Navigation />);
    
    const previewLink = screen.getByRole('link', { name: 'Live Preview' });
    
    expect(previewLink).toHaveClass('bg-purple-600');
    expect(previewLink).toHaveClass('text-white');
  });

  it('should render logo link pointing to home', () => {
    usePathname.mockReturnValue('/docs');
    
    render(<Navigation />);
    
    const logoLink = screen.getByText('RandomImageAPI').closest('a');
    expect(logoLink).toHaveAttribute('href', '/');
  });

  it('should have fixed positioning on the nav element', () => {
    usePathname.mockReturnValue('/');
    
    render(<Navigation />);
    
    const nav = screen.getByRole('navigation');
    expect(nav).toHaveClass('fixed');
    expect(nav).toHaveClass('top-0');
    expect(nav).toHaveClass('z-50');
  });
});
