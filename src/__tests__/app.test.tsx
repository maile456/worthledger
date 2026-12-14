import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';

describe('WorthLedger App UI integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders curated demo objects and drops unit cost live when clicking +1 用了一次', () => {
    render(<App />);

    // Demo dress starts at 2 uses: 689 / 2 = ¥344.5
    const costBefore = screen.getByTestId('unit-cost-demo-dress').textContent;
    expect(costBefore).toBe('¥344.5');

    const logBtn = screen.getByTestId('log-use-demo-dress');
    fireEvent.click(logBtn);

    // After +1 use -> 3 uses: 689 / 3 = ¥229.7
    const costAfter = screen.getByTestId('unit-cost-demo-dress').textContent;
    expect(costAfter).toBe('¥229.7');
  });

  it('recalculates costs when switching between Original Price and Net of Resale', () => {
    render(<App />);

    // Fujifilm X100VI gross: 11390 / 44 = ¥258.9
    expect(screen.getByTestId('unit-cost-demo-fuji').textContent).toBe('¥258.9');

    // Click Net of Resale (take first desktop toggle button)
    const netButtons = screen.getAllByRole('button', { name: '扣残值净成本' });
    fireEvent.click(netButtons[0]);

    // Net: (11390 - 10200) / 44 = 1190 / 44 = ¥27.05
    expect(screen.getByTestId('unit-cost-demo-fuji').textContent).toBe('¥27.05');
  });

  it('adds a new item via the modal and displays it in the cabinet', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /记一件好物/ }));
    const dialog = screen.getByRole('dialog');

    fireEvent.change(within(dialog).getByLabelText(/物品名称/), {
      target: { value: 'Kindle Paperwhite' },
    });
    fireEvent.change(within(dialog).getByLabelText(/购入价格/), {
      target: { value: '1099' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: '保存到展柜' }));

    expect(screen.getByText('Kindle Paperwhite')).toBeInTheDocument();
  });

  it('opens Buy Check simulator and updates verdict interactively', () => {
    render(<App />);

    const buyBtns = screen.getAllByRole('button', { name: /值不值得买/ });
    fireEvent.click(buyBtns[0]);

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByTestId('buy-check-verdict')).toBeInTheDocument();

    // Click the impulse gadget preset -> skip warning
    fireEvent.click(within(dialog).getByRole('button', { name: /筋膜枪/ }));
    expect(within(dialog).getByText(/快跑/)).toBeInTheDocument();
  });

  it('toggles language to English and opens 3:4 Poster Studio without errors', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle language' }));
    expect(screen.getByRole('heading', { level: 1, name: 'WorthLedger' })).toBeInTheDocument();

    const posterBtns = screen.getAllByRole('button', { name: /3:4 Poster/ });
    fireEvent.click(posterBtns[0]);

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByLabelText('3:4 Poster live preview')).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Receipt' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Gallery' }));
  });
});
