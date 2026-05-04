import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import PreviewPage from './page';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn().mockReturnValue('/preview'),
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

jest.mock('@/components/Navigation', () => ({
  __esModule: true,
  default: () => <nav data-testid="navigation">Navigation</nav>,
}));

global.fetch = jest.fn();

const getResponseTypeButtons = () => {
  const buttons = screen.getAllByRole('button').filter((btn) => {
    const text = btn.textContent || '';
    return text.includes('Image') || text.includes('JSON');
  });
  const imageButton = buttons.find((btn) => (btn.textContent || '').includes('Image'));
  const jsonButton = buttons.find((btn) => (btn.textContent || '').includes('JSON'));
  return { imageButton, jsonButton };
};

describe('PreviewPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockReset();
  });

  describe('rendering', () => {
    it('should render the page title and description', () => {
      render(<PreviewPage />);
      
      expect(screen.getByText('Live Preview')).toBeInTheDocument();
      expect(
        screen.getByText(/Test the Random Image API with custom parameters/i)
      ).toBeInTheDocument();
    });

    it('should render the navigation component', () => {
      render(<PreviewPage />);
      
      expect(screen.getByTestId('navigation')).toBeInTheDocument();
    });

    it('should render the Parameters section', () => {
      render(<PreviewPage />);
      
      expect(screen.getByText('Parameters')).toBeInTheDocument();
    });

    it('should render all select dropdowns', () => {
      render(<PreviewPage />);
      
      const selects = screen.getAllByRole('combobox');
      expect(selects.length).toBeGreaterThan(0);
    });

    it('should render number inputs for width and height', () => {
      render(<PreviewPage />);
      
      expect(screen.getByPlaceholderText('e.g. 800')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('e.g. 600')).toBeInTheDocument();
    });

    it('should render response type buttons', () => {
      render(<PreviewPage />);
      
      const { imageButton, jsonButton } = getResponseTypeButtons();
      expect(imageButton).toBeInTheDocument();
      expect(jsonButton).toBeInTheDocument();
    });

    it('should render action buttons', () => {
      render(<PreviewPage />);
      
      expect(
        screen.getByRole('button', { name: /Generate Random Image/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /Reset All/i })
      ).toBeInTheDocument();
    });

    it('should render quick examples section', () => {
      render(<PreviewPage />);
      
      expect(screen.getByText('Quick Examples')).toBeInTheDocument();
    });

    it('should render "Ready to Generate" message initially', () => {
      render(<PreviewPage />);
      
      expect(screen.getByText('Ready to Generate')).toBeInTheDocument();
    });

    it('should show feature cards in initial state', () => {
      render(<PreviewPage />);
      
      expect(screen.getByText('Image Mode')).toBeInTheDocument();
      expect(screen.getByText('JSON Mode')).toBeInTheDocument();
      expect(screen.getByText('Customizable')).toBeInTheDocument();
    });
  });

  describe('form interactions', () => {
    it('should update width when typing in input', () => {
      render(<PreviewPage />);
      
      const widthInput = screen.getByPlaceholderText('e.g. 800') as HTMLInputElement;
      fireEvent.change(widthInput, { target: { value: '800' } });
      
      expect(widthInput.value).toBe('800');
    });

    it('should update height when typing in input', () => {
      render(<PreviewPage />);
      
      const heightInput = screen.getByPlaceholderText('e.g. 600') as HTMLInputElement;
      fireEvent.change(heightInput, { target: { value: '600' } });
      
      expect(heightInput.value).toBe('600');
    });

    it('should switch return type to JSON when clicking JSON button', () => {
      render(<PreviewPage />);
      
      const { imageButton, jsonButton } = getResponseTypeButtons();
      
      expect(imageButton).toHaveClass('bg-purple-600');
      expect(jsonButton).not.toHaveClass('bg-purple-600');
      
      fireEvent.click(jsonButton!);
      
      const { imageButton: imageButtonAfter, jsonButton: jsonButtonAfter } = getResponseTypeButtons();
      expect(jsonButtonAfter).toHaveClass('bg-purple-600');
      expect(imageButtonAfter).not.toHaveClass('bg-purple-600');
    });

    it('should reset form when clicking Reset All', () => {
      render(<PreviewPage />);
      
      const widthInput = screen.getByPlaceholderText('e.g. 800') as HTMLInputElement;
      fireEvent.change(widthInput, { target: { value: '9999' } });
      
      expect(widthInput.value).toBe('9999');
      
      fireEvent.click(screen.getByRole('button', { name: /Reset All/i }));
      
      expect(widthInput.value).toBe('');
    });
  });

  describe('URL building', () => {
    it('should build URL with default returnType parameter', async () => {
      render(<PreviewPage />);
      
      fireEvent.click(screen.getByRole('button', { name: /Generate Random Image/i }));
      
      await waitFor(() => {
        const codeElements = screen.getAllByText((content) => 
          content.includes('/api/image/random')
        );
        expect(codeElements.length).toBeGreaterThan(0);
      });
    });
  });

  describe('generate button behavior', () => {
    it('should show loading state when generating', async () => {
      render(<PreviewPage />);
      
      (global.fetch as jest.Mock).mockImplementation(
        () =>
          new Promise((resolve) => {
            setTimeout(
              () =>
                resolve({
                  ok: true,
                  json: () => Promise.resolve({ success: true, data: {} }),
                }),
              100
            );
          })
      );
      
      const { jsonButton } = getResponseTypeButtons();
      fireEvent.click(jsonButton!);
      
      const generateButton = screen.getByRole('button', { name: /Generate Random Image/i });
      fireEvent.click(generateButton);
      
      await waitFor(() => {
        expect(screen.getByText('Loading...')).toBeInTheDocument();
      });
    });

    it('should disable generate button while loading', async () => {
      render(<PreviewPage />);
      
      (global.fetch as jest.Mock).mockImplementation(
        () =>
          new Promise((resolve) => {
            setTimeout(
              () =>
                resolve({
                  ok: true,
                  json: () => Promise.resolve({ success: true, data: {} }),
                }),
              100
            );
          })
      );
      
      const { jsonButton } = getResponseTypeButtons();
      fireEvent.click(jsonButton!);
      
      const generateButton = screen.getByRole('button', { name: /Generate Random Image/i });
      fireEvent.click(generateButton);
      
      await waitFor(() => {
        expect(generateButton).toBeDisabled();
      });
    });
  });

  describe('error handling', () => {
    it('should show error message when fetch fails', async () => {
      render(<PreviewPage />);
      
      (global.fetch as jest.Mock).mockRejectedValue(
        new Error('Network error')
      );
      
      const { jsonButton } = getResponseTypeButtons();
      fireEvent.click(jsonButton!);
      fireEvent.click(screen.getByRole('button', { name: /Generate Random Image/i }));
      
      await waitFor(() => {
        expect(screen.getByText('Error')).toBeInTheDocument();
        expect(screen.getByText('Network error')).toBeInTheDocument();
      });
    });

    it('should show error message when response is not ok', async () => {
      render(<PreviewPage />);
      
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 404,
      });
      
      const { jsonButton } = getResponseTypeButtons();
      fireEvent.click(jsonButton!);
      fireEvent.click(screen.getByRole('button', { name: /Generate Random Image/i }));
      
      await waitFor(() => {
        expect(screen.getByText(/HTTP error! status: 404/)).toBeInTheDocument();
      });
    });
  });

  describe('quick examples', () => {
    it('should have "Use" buttons in quick examples', () => {
      render(<PreviewPage />);
      
      const useButtons = screen.getAllByRole('button', { name: /Use/i });
      expect(useButtons.length).toBeGreaterThan(0);
    });
  });
});
